"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, RefreshCw, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { Transaction, generateDummyData } from "@/utils/dummyData";
import { TransactionList } from "./TransactionList";
import { reconcileTransactions } from "@/actions/reconcile";

interface Match {
  bankId: string;
  systemId: string;
  confidence: number;
}

interface ReconciliationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReconciliationModal({
  isOpen,
  onClose,
}: ReconciliationModalProps) {
  const [bankTransactions, setBankTransactions] = useState<Transaction[]>([]);
  const [systemTransactions, setSystemTransactions] = useState<Transaction[]>(
    [],
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchesFound, setMatchesFound] = useState<number>(0);
  const [processingTime, setProcessingTime] = useState<number>(0);
  const [showNoMatchesAlert, setShowNoMatchesAlert] = useState(false);

  // Track currently visible paginated transactions
  const [currentBankPage, setCurrentBankPage] = useState<Transaction[]>([]);
  const [currentSystemPage, setCurrentSystemPage] = useState<Transaction[]>([]);

  // Initialize data on open
  useEffect(() => {
    if (isOpen) {
      const data = generateDummyData(1000);
      setBankTransactions(data.bank);
      setSystemTransactions(data.system);
      setMatchesFound(0);
    }
  }, [isOpen]);

  const handleAIMatch = async () => {
    setIsProcessing(true);
    const startTime = performance.now();

    try {
      // Use ONLY current page transactions (visible items)
      const unmatchedBank = currentBankPage.filter((t) => !t.selected);
      const unmatchedSystem = currentSystemPage.filter((t) => !t.selected);

      const matches = await reconcileTransactions(
        unmatchedBank,
        unmatchedSystem,
      );

      const endTime = performance.now();
      const timeInSeconds = ((endTime - startTime) / 1000).toFixed(2);
      setProcessingTime(Number(timeInSeconds));

      if (matches && Array.isArray(matches) && matches.length > 0) {
        const bankIds = new Set(matches.map((m: Match) => m.bankId));
        const sysIds = new Set(matches.map((m: Match) => m.systemId));

        // Update and REORDER transactions to align matches side by side
        setBankTransactions((prev) => {
          const matched = prev
            .filter((t) => bankIds.has(t.id))
            .map((t) => ({ ...t, selected: true }));
          const unmatched = prev.filter((t) => !bankIds.has(t.id));
          return [...matched, ...unmatched];
        });

        setSystemTransactions((prev) => {
          // Create system transactions in the same order as bank matches
          const matched: Transaction[] = [];
          const unmatched = prev.filter((t) => !sysIds.has(t.id));

          // For each match, add system transaction in order
          for (const match of matches) {
            const systemTx = prev.find((t) => t.id === match.systemId);
            if (systemTx) {
              matched.push({ ...systemTx, selected: true });
            }
          }

          return [...matched, ...unmatched];
        });

        // Accumulate matches (previous + new)
        setMatchesFound((prev) => prev + matches.length);
      } else {
        // No matches found - show alert
        setShowNoMatchesAlert(true);
      }
    } catch (error) {
      console.error("AI Error", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConciliate = () => {
    // Remove selected items with animation
    setBankTransactions((prev) => prev.filter((t) => !t.selected));
    setSystemTransactions((prev) => prev.filter((t) => !t.selected));
    setMatchesFound(0);
    // Optional success toast here
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-2xl w-full max-w-[95vw] h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-gray-50 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="font-bold text-gray-800 text-lg">
              Conciliación Bancaria
            </h2>
            <div className="flex gap-1 text-sm bg-white border rounded-md p-0.5">
              <button className="px-3 py-1 bg-[#6633cc]/10 text-[#6633cc] font-medium rounded-sm">
                Conciliación automática
              </button>
              <button className="px-3 py-1 text-gray-500 hover:bg-gray-50 rounded-sm">
                Reglas
              </button>
              <button className="px-3 py-1 text-gray-500 hover:bg-gray-50 rounded-sm">
                Extractos
              </button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden p-6 bg-[#F8F9FA] flex gap-4">
          {/* Left Column: Bank */}
          <div className="flex-1 flex flex-col min-w-0">
            <TransactionList
              title="Movimientos Banco Galicia"
              transactions={bankTransactions}
              type="bank"
              onPageChange={setCurrentBankPage}
            />
          </div>

          {/* Center Actions */}
          <div className="w-48 flex flex-col items-center justify-center gap-4 shrink-0">
            {matchesFound > 0 ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col gap-3 w-full"
              >
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-600 mb-1">
                    {matchesFound}
                  </p>
                  <p className="text-xs text-green-800 font-medium uppercase tracking-wide">
                    Matches Encontrados
                  </p>
                  {processingTime > 0 && (
                    <p className="text-[10px] text-green-600 mt-1">
                      ⚡ {processingTime}s
                    </p>
                  )}
                </div>

                <button
                  onClick={handleConciliate}
                  className="group relative w-full overflow-hidden rounded-lg bg-green-600 px-4 py-3 text-white shadow hover:bg-green-700 transition-all active:scale-95"
                >
                  <div className="flex items-center justify-center gap-2 relative z-10 font-medium">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Confirmar</span>
                  </div>
                </button>
              </motion.div>
            ) : (
              <div className="flex flex-col gap-3 w-full">
                <button
                  onClick={handleAIMatch}
                  disabled={isProcessing}
                  className="group relative w-full overflow-hidden rounded-xl bg-[#6633cc] hover:bg-[#5a2ca8] px-4 py-4 text-white shadow-lg transition-all hover:shadow-[#6633cc]/25 active:scale-95 disabled:opacity-70"
                >
                  <div className="bg-white/10 absolute inset-0 translate-y-full transition-transform group-hover:translate-y-0" />
                  <div className="flex flex-col items-center gap-2 relative z-10">
                    {isProcessing ? (
                      <RefreshCw className="w-8 h-8 animate-spin" />
                    ) : (
                      <Sparkles className="w-8 h-8 animate-pulse" />
                    )}
                    <span className="font-bold tracking-tight">
                      IA Magic Match
                    </span>
                  </div>
                </button>
                <p className="text-xs text-center text-gray-400 px-2 leading-relaxed">
                  Nuestra IA analizará importes y fechas para sugerir
                  coincidencias.
                </p>
              </div>
            )}
          </div>

          {/* Right Column: System */}
          <div className="flex-1 flex flex-col min-w-0">
            <TransactionList
              title="Movimientos Contables (Sistema)"
              transactions={systemTransactions}
              type="system"
              onPageChange={setCurrentSystemPage}
            />
          </div>
        </div>

        {/* No Matches Alert Modal */}
        {showNoMatchesAlert && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-lg shadow-xl p-6 max-w-sm mx-4"
            >
              <h3 className="text-base font-semibold text-gray-900 mb-2">
                No hay coincidencias
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                No se encontraron coincidencias automáticas en la página actual.
                Se requiere verificación manual.
              </p>
              <button
                onClick={() => setShowNoMatchesAlert(false)}
                className="w-full bg-[#6633cc] hover:bg-[#5a2ca8] text-white text-sm font-medium px-4 py-2 rounded transition-colors"
              >
                Entiendo
              </button>
            </motion.div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
