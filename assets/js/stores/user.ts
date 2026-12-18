import { StateCreator } from "zustand";

export interface UserSliceState {
  currentUser: {
    firstname: string;
    lastname: string;
    fullname: string;
    email: string;
    id: string;
  }

  setUser: (user: Record<string, string>) => void;
  removeUser: () => void;
}

const getFullname = (user: Record<string, string>): string => {
  if (!user.firstname) return ''
  if (!user.lastname) return ''

  return `${user.firstname} ${user.lastname}`
}

export const createUserSlice: StateCreator<UserSliceState, [], [], UserSliceState> = (set: Function) => ({
  currentUser: {
    fullname: '',
    firstname: '',
    lastname: '',
    email: '',
    id: '',
  },
  setUser: (user: Record<string, string>) => set((state: UserSliceState) => {
    const fullname = getFullname(user)

    if (!user.email) return state
    if (!user.id) return state

    return {
      ...state,
      currentUser: {
        fullname,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        id: `${user.id}`
      }
    }
  }),
  removeUser: () => set((state: UserSliceState) => ({
    ...state,
    currentUser: {
      fullname: '',
      email: '',
      id: ''
    }
  }
  ))
})
