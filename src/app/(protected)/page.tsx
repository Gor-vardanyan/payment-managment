"use client";

import { useSessionStore, usePaymentStore } from "@/store";
import { formatDistanceToNow } from "date-fns";
import { CreditCard, ArrowDown, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import TransactionsHistory from "@/components/transactions/history";

export default function ProtectedPage() {
  const { user } = useSessionStore();
  const { balance, history, addBalance } = usePaymentStore();
  const [showFullHistory, setShowFullHistory] = useState(false);
  const [amount, setAmount] = useState<number>(0);

  const handleUpdateBalance = (e: React.FormEvent, add = true) => {
    e.preventDefault();
    if (amount > 0) {
      addBalance(amount, add ? "add" : "subtract");
      setAmount(0);
    }
  };

  return (
    <div className="container max-h-[50%] overflow-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">
            Welcome, {user?.name || "User"}
          </h2>
          <p className="text-gray-600 mb-4">Buy Books, Movies, Music...</p>
          <p className="text-gray-600 mb-4">
            Manage your balance and payments.
          </p>
          <p className="text-gray-600 mb-4">
            View your transaction&apos;s history and track your spending over
            time.
          </p>
        </div>

        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-lg shadow-md text-white">
          <div className="flex items-center mb-4">
            <CreditCard className="h-6 w-6 mr-2" />
            <h2 className="text-xl font-semibold">Current Balance</h2>
          </div>
          <p className="text-3xl font-bold mb-2">${balance.toFixed(2)}</p>

          <div className="flex flex-col gap-3">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">$</span>
              </div>
              <input
                type="number"
                min="1"
                step="1"
                value={amount || ""}
                onChange={(e) => {
                  console.log("aaaaa", e);
                  setAmount(Number(e.target.value));
                }}
                className="block w-full pl-8 pr-12 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Amount"
                required
              />
            </div>
            <div className="flex w-full justify-between gap-3">
              <button
                type="button"
                disabled={amount <= 0}
                onClick={(e) => handleUpdateBalance(e, true)}
                className={`bg-indigo-600 hover:bg-indigo-700 ${
                  amount <= 0
                    ? "opacity-50 cursor-not-allowed hover:bg-indigo-600"
                    : ""
                } text-white py-1 px-2 rounded-md transition-colors`}
              >
                Add Funds
              </button>
              <button
                type="button"
                disabled={amount <= 0}
                onClick={(e) => handleUpdateBalance(e, false)}
                className={`bg-indigo-600 hover:bg-indigo-700 ${
                  amount <= 0
                    ? "opacity-50 cursor-not-allowed hover:bg-indigo-600"
                    : ""
                } text-white py-1 px-2 rounded-md transition-colors`}
              >
                Reduce Funds
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Quick Links</h2>
          <div className="space-y-2">
            <Link
              href="/books"
              className="flex items-center text-indigo-600 hover:text-indigo-800 py-1"
            >
              <ArrowDown className="h-4 w-4 mr-2 rotate-45" />
              <span>Browse Books</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10">
        <div className="md:col-span-3">
          <h2 className="text-2xl font-bold mb-6">Recent Transactions</h2>

          {history.length === 0 ? (
            <>
              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <p className="text-gray-500">No transactions yet.</p>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Product
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Category
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {history.slice(0, 5).map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {transaction.name}
                        </div>
                        {transaction.description && (
                          <div className="text-xs text-gray-500 truncate max-w-xs">
                            {transaction.description}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(transaction.date), {
                            addSuffix: true,
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {transaction.category}
                        </span>
                        {transaction.collectionLength > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            {transaction.collectionLength} items
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                        -${transaction.price.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {history.length > 0 && (
                <div className="bg-gray-50 px-6 py-3 flex justify-center">
                  <button
                    onClick={() => setShowFullHistory(!showFullHistory)}
                    className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center"
                  >
                    {showFullHistory ? (
                      <>
                        <span>Hide full history</span>
                        <ChevronUp className="h-4 w-4 ml-1" />
                      </>
                    ) : (
                      <>
                        <span>View all transactions</span>
                        <ChevronDown className="h-4 w-4 ml-1" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {showFullHistory && (
            <div className="mt-8">
              <TransactionsHistory />
            </div>
          )}
        </div>

        <div className="md:col-span-1">
          <h2 className="text-2xl font-bold mb-6">Stats</h2>
          <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Transactions</p>
              <p className="text-xl font-bold">{history.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Money Spent</p>
              <p className="text-xl font-bold text-red-600">
                $
                {history
                  .reduce((total, transaction) => total + transaction.price, 0)
                  .toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
