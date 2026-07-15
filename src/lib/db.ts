import { Course, CourseMaterial, CourseSummary, PracticeQuiz, ChatMessage, UserAccount } from "../types";

const DB_NAME = "AIStudyCompanionDB";
const DB_VERSION = 2;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = request.result;
      
      if (!db.objectStoreNames.contains("courses")) {
        db.createObjectStore("courses", { keyPath: "id" });
      }
      
      if (!db.objectStoreNames.contains("materials")) {
        const materialStore = db.createObjectStore("materials", { keyPath: "id" });
        materialStore.createIndex("courseId", "courseId", { unique: false });
      }
      
      if (!db.objectStoreNames.contains("summaries")) {
        db.createObjectStore("summaries", { keyPath: "courseId" });
      }
      
      if (!db.objectStoreNames.contains("quizzes")) {
        const quizStore = db.createObjectStore("quizzes", { keyPath: "id" });
        quizStore.createIndex("courseId", "courseId", { unique: false });
      }
      
      if (!db.objectStoreNames.contains("chats")) {
        const chatStore = db.createObjectStore("chats", { keyPath: "id" });
        chatStore.createIndex("courseId", "courseId", { unique: false });
      }

      if (!db.objectStoreNames.contains("users")) {
        db.createObjectStore("users", { keyPath: "username" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const dbService = {
  // User methods
  async getUser(username: string): Promise<UserAccount | null> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("users", "readonly");
      const store = tx.objectStore("users");
      const request = store.get(username);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  },

  async saveUser(user: UserAccount): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("users", "readwrite");
      const store = tx.objectStore("users");
      const request = store.put(user);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  // Course methods
  async getCourses(userId: string): Promise<Course[]> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("courses", "readonly");
      const store = tx.objectStore("courses");
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result || [];
        resolve(results.filter((course: Course) => course.userId === userId));
      };
      request.onerror = () => reject(request.error);
    });
  },

  async addCourse(course: Course): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("courses", "readwrite");
      const store = tx.objectStore("courses");
      const request = store.put(course);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async deleteCourse(courseId: string): Promise<void> {
    const db = await openDB();
    // Delete course and all related materials, summary, quizzes, chats
    return new Promise(async (resolve, reject) => {
      try {
        // Delete course
        const tx1 = db.transaction("courses", "readwrite");
        tx1.objectStore("courses").delete(courseId);
        
        // Delete materials
        const materials = await this.getMaterials(courseId);
        const tx2 = db.transaction("materials", "readwrite");
        const matStore = tx2.objectStore("materials");
        for (const mat of materials) {
          matStore.delete(mat.id);
        }

        // Delete summary
        const tx3 = db.transaction("summaries", "readwrite");
        tx3.objectStore("summaries").delete(courseId);

        // Delete quizzes
        const quizzes = await this.getQuizzes(courseId);
        const tx4 = db.transaction("quizzes", "readwrite");
        const quizStore = tx4.objectStore("quizzes");
        for (const q of quizzes) {
          quizStore.delete(q.id);
        }

        // Delete chats
        const chats = await this.getChats(courseId);
        const tx5 = db.transaction("chats", "readwrite");
        const chatStore = tx5.objectStore("chats");
        for (const c of chats) {
          chatStore.delete(c.id);
        }

        resolve();
      } catch (err) {
        reject(err);
      }
    });
  },

  // Materials methods
  async getMaterials(courseId: string): Promise<CourseMaterial[]> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("materials", "readonly");
      const store = tx.objectStore("materials");
      const index = store.index("courseId");
      const request = index.getAll(courseId);
      request.onsuccess = () => {
        const list = request.result || [];
        list.sort((a: CourseMaterial, b: CourseMaterial) => {
          const posA = a.position !== undefined ? a.position : 999999;
          const posB = b.position !== undefined ? b.position : 999999;
          if (posA !== posB) return posA - posB;
          return a.uploadedAt - b.uploadedAt;
        });
        resolve(list);
      };
      request.onerror = () => reject(request.error);
    });
  },

  async addMaterial(material: CourseMaterial): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("materials", "readwrite");
      const store = tx.objectStore("materials");
      const request = store.put(material);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async deleteMaterial(materialId: string): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("materials", "readwrite");
      const store = tx.objectStore("materials");
      const request = store.delete(materialId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async updateMaterialsPositions(materialsList: CourseMaterial[]): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      if (materialsList.length === 0) {
        resolve();
        return;
      }
      const tx = db.transaction("materials", "readwrite");
      const store = tx.objectStore("materials");
      let errorOccurred = false;
      let completedCount = 0;

      materialsList.forEach((material, index) => {
        const updatedMaterial = { ...material, position: index };
        const request = store.put(updatedMaterial);
        request.onsuccess = () => {
          completedCount++;
          if (completedCount === materialsList.length && !errorOccurred) {
            resolve();
          }
        };
        request.onerror = () => {
          if (!errorOccurred) {
            errorOccurred = true;
            reject(request.error);
          }
        };
      });
    });
  },

  // Summaries methods
  async getSummary(courseId: string): Promise<CourseSummary | null> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("summaries", "readonly");
      const store = tx.objectStore("summaries");
      const request = store.get(courseId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  },

  async saveSummary(summary: CourseSummary): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("summaries", "readwrite");
      const store = tx.objectStore("summaries");
      const request = store.put(summary);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async deleteSummary(courseId: string): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("summaries", "readwrite");
      const store = tx.objectStore("summaries");
      const request = store.delete(courseId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  // Quizzes methods
  async getQuizzes(courseId: string): Promise<PracticeQuiz[]> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("quizzes", "readonly");
      const store = tx.objectStore("quizzes");
      const index = store.index("courseId");
      const request = index.getAll(courseId);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  },

  async addQuiz(quiz: PracticeQuiz): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("quizzes", "readwrite");
      const store = tx.objectStore("quizzes");
      const request = store.put(quiz);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async deleteQuiz(quizId: string): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("quizzes", "readwrite");
      const store = tx.objectStore("quizzes");
      const request = store.delete(quizId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  // Chat methods
  async getChats(courseId: string): Promise<ChatMessage[]> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("chats", "readonly");
      const store = tx.objectStore("chats");
      const index = store.index("courseId");
      const request = index.getAll(courseId);
      request.onsuccess = () => {
        const results = request.result || [];
        // Sort by timestamp ascending
        results.sort((a, b) => a.timestamp - b.timestamp);
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  },

  async addChat(chat: ChatMessage): Promise<void> {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("chats", "readwrite");
      const store = tx.objectStore("chats");
      const request = store.put(chat);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async clearChats(courseId: string): Promise<void> {
    const db = await openDB();
    const chats = await this.getChats(courseId);
    return new Promise((resolve, reject) => {
      const tx = db.transaction("chats", "readwrite");
      const store = tx.objectStore("chats");
      for (const c of chats) {
        store.delete(c.id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
};
