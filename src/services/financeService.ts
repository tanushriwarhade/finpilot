import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  deleteDoc,
  updateDoc,
  onSnapshot,
  Timestamp
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { Transaction, UserProfile, Budget, FinancialInsight, Simulation } from "../types";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const financeService = {
  // --- User Profile ---
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const path = `users/${uid}`;
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() as UserProfile : null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
      return null;
    }
  },

  async createUserProfile(profile: UserProfile) {
    const path = `users/${profile.uid}`;
    try {
      await setDoc(doc(db, 'users', profile.uid), {
        ...profile,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async updateHealthScore(uid: string, score: number) {
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        healthScore: score,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  // --- Transactions ---
  async addTransaction(transaction: Transaction) {
    const path = 'transactions';
    try {
      await addDoc(collection(db, path), {
        ...transaction,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getTransactions(userId: string): Promise<Transaction[]> {
    const path = 'transactions';
    try {
      const q = query(
        collection(db, path), 
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  subscribeTransactions(userId: string, callback: (transactions: Transaction[]) => void) {
    const path = 'transactions';
    try {
      const q = query(
        collection(db, path), 
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );
      return onSnapshot(q, (snapshot) => {
        const transactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
        callback(transactions);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  // --- Budgets ---
  async upsertBudget(budget: Budget) {
    const path = 'budgets';
    try {
      if (budget.id) {
        await updateDoc(doc(db, path, budget.id), { ...budget });
      } else {
        await addDoc(collection(db, path), budget);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getBudgets(userId: string): Promise<Budget[]> {
    const path = 'budgets';
    try {
      const q = query(collection(db, path), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Budget));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  },

  // --- Insights ---
  async addInsight(insight: FinancialInsight) {
    const path = 'insights';
    try {
      await addDoc(collection(db, path), {
        ...insight,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getInsights(userId: string): Promise<FinancialInsight[]> {
    const path = 'insights';
    try {
      const q = query(
        collection(db, path), 
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FinancialInsight));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }
};
