// services/firebaseService.js
// Professional and scalable Q&A service for Firebase
// Designed for maintainability and long-term extensibility

import { db, storage, auth } from "../utilis/firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

/* ==================== QUESTION SERVICES ==================== */

/**
 * Create a new question
 * @param {Object} questionData
 * @param {string} questionData.title
 * @param {string} questionData.description
 * @param {string} [questionData.category="General"]
 * @param {File|null} questionData.file
 * @returns {Promise<string>} - Newly created question ID
 */
export const createQuestion = async ({
  title,
  description,
  category = "General",
  file = null,
}) => {
  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in to create a question.");

  let fileUrl = null;

  if (file) {
    const fileReference = storageRef(
      storage,
      `questions/${user.uid}/${Date.now()}_${file.name}`,
    );
    await uploadBytes(fileReference, file);
    fileUrl = await getDownloadURL(fileReference);
  }

  const questionRef = await addDoc(collection(db, "questions"), {
    title: title.trim(),
    description: description.trim(),
    category,
    authorId: user.uid,
    authorEmail: user.email,
    fileUrl,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return questionRef.id;
};

/**
 * Update an existing question
 * @param {string} questionId
 * @param {Object} updatedData
 * @param {File|null} file
 */
export const updateQuestion = async (questionId, updatedData, file = null) => {
  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in to update a question.");

  if (file) {
    const fileReference = storageRef(
      storage,
      `questions/${user.uid}/${Date.now()}_${file.name}`,
    );
    await uploadBytes(fileReference, file);
    updatedData.fileUrl = await getDownloadURL(fileReference);
  }

  const docRef = doc(db, "questions", questionId);
  await updateDoc(docRef, {
    ...updatedData,
    updatedAt: serverTimestamp(),
  });
};

/**
 * Delete a question by ID
 * @param {string} questionId
 */
export const deleteQuestion = async (questionId) => {
  const docRef = doc(db, "questions", questionId);
  await deleteDoc(docRef);
};

/**
 * Fetch all questions, sorted by newest first
 * @returns {Promise<Array>} - List of questions
 */
export const getAllQuestions = async () => {
  try {
    const q = query(collection(db, "questions"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Failed to fetch questions:", error);
    return [];
  }
};

/**
 * Fetch a single question by ID
 * @param {string} questionId
 * @returns {Promise<Object|null>} - Question object or null
 */
export const getQuestionById = async (questionId) => {
  if (!questionId) return null;

  try {
    const docRef = doc(db, "questions", questionId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
  } catch (error) {
    console.error(`Failed to fetch question ${questionId}:`, error);
    return null;
  }
};

/* ==================== ANSWER SERVICES ==================== */

/**
 * Fetch all answers for a question
 * @param {string} questionId
 * @returns {Promise<Array>} - Array of answer objects
 */
export const getAnswersByQuestion = async (questionId) => {
  if (!questionId) return [];

  try {
    const q = query(
      collection(db, "answers"),
      where("questionId", "==", questionId),
      orderBy("createdAt", "asc"),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error(`Failed to fetch answers for question ${questionId}:`, error);
    return [];
  }
};

/**
 * Fetch answers by a specific user for a question
 * @param {string} questionId
 * @param {string} userId
 * @returns {Promise<Array>} - Array of user's answers
 */
export const getUserAnswers = async (questionId, userId) => {
  if (!questionId || !userId) return [];

  try {
    const q = query(
      collection(db, "answers"),
      where("questionId", "==", questionId),
      where("authorId", "==", userId),
      orderBy("createdAt", "asc"),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error(
      `Failed to fetch user answers for question ${questionId}:`,
      error,
    );
    return [];
  }
};

/**
 * Post a new answer to a question
 * @param {string} questionId
 * @param {string} answerText
 * @returns {Promise<{success: boolean, id?: string}>}
 */
export const postAnswer = async (questionId, answerText) => {
  const user = auth.currentUser;
  if (!user) throw new Error("You must be logged in to post an answer.");

  try {
    const docRef = await addDoc(collection(db, "answers"), {
      questionId,
      answer: answerText.trim(),
      authorId: user.uid,
      authorEmail: user.email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error(`Failed to post answer for question ${questionId}:`, error);
    return { success: false };
  }
};
