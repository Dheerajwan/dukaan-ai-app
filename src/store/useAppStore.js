import { create } from 'zustand'

export const useAppStore = create((set) => ({
  user: null,
  business: null,
  generatedContent: null,
  generatedPoster: null,
  language: 'english',

  setUser: (user) => set({ user }),
  setBusiness: (business) => set({ business }),
  setGeneratedContent: (content) => set({ generatedContent: content }),
  setGeneratedPoster: (poster) => set({ generatedPoster: poster }),
  setLanguage: (language) => set({ language }),
  clearContent: () => set({ generatedContent: null, generatedPoster: null }),
})) 
