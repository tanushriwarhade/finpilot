import { Transaction } from "../types";

const callAIEndpoint = async (path: string, body: any) => {
  const response = await fetch(`/api/${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI service failed (${path}): ${errorText}`);
  }

  return response.json();
};

export const parseFinanceText = async (text: string): Promise<Partial<Transaction>> => {
  return callAIEndpoint('parse', { text });
};

export const generateInsights = async (transactions: Transaction[], userProfile: any): Promise<string[]> => {
  return callAIEndpoint('insights', { transactions, profile: userProfile });
};

export const predictCashFlow = async (transactions: Transaction[]): Promise<any> => {
  return callAIEndpoint('predict', { transactions });
};

export const simulateScenario = async (transactions: Transaction[], scenario: string): Promise<any> => {
  return callAIEndpoint('simulate', { transactions, scenario });
};
