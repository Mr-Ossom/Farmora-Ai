import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export const firestoreService = {
  // Generic CRUD
  async createDocument(collectionName, data) {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  },

  async getUserDocuments(collectionName, uid, orderByField = 'createdAt', orderDirection = 'desc') {
    const q = query(
      collection(db, collectionName), 
      where("uid", "==", uid)
    );
    
    const querySnapshot = await getDocs(q);
    let docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    if (orderByField) {
      docs.sort((a, b) => {
        const valA = a[orderByField] || '';
        const valB = b[orderByField] || '';
        if (orderDirection === 'asc') {
          return valA > valB ? 1 : valA < valB ? -1 : 0;
        } else {
          return valA < valB ? 1 : valA > valB ? -1 : 0;
        }
      });
    }
    
    return docs;
  },

  async getDocument(collectionName, docId) {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  },

  async updateDocument(collectionName, docId, data) {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });
  },

  async deleteDocument(collectionName, docId) {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
  }
};
