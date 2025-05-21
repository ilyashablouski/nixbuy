import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ICreateAnnouncement, IPlanOption } from "@/app/create-announcement/types";
import { RootState } from "@/store";

interface IInitialState {
  announcementData: ICreateAnnouncement | null;
  chosenPlan: IPlanOption | null;
}

const initialState: IInitialState = {
    announcementData: null,
    chosenPlan: null,
};

export const announcementSlice = createSlice({
  name: "announcement",
  initialState,
  reducers: {
    setAnnouncementData(state, action: PayloadAction<ICreateAnnouncement | null>) {
      state.announcementData = action.payload;
    },
    setChosenPlan(state, action: PayloadAction<IPlanOption>) {
      state.chosenPlan = action.payload;
    }
  },
});

export const selectAnnouncementData = (state: RootState) => state.announcement.announcementData;
export const selectChosenPlan = (state: RootState) => state.announcement.chosenPlan;

export const { setAnnouncementData, setChosenPlan } = announcementSlice.actions;

export default announcementSlice.reducer;
