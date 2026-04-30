import { configureStore } from '@reduxjs/toolkit'
import interactionReducer from './interactionSlice'
import formReducer from './formSlice'
import chatReducer from './chatSlice'

export const store = configureStore({
  reducer: {
    interaction: interactionReducer,
    form: formReducer,
    chat: chatReducer,
  },
})

export default store
