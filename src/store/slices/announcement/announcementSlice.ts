import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { ICreateAnnouncement, IFilteredAnnouncement, IPlanOption } from "@/app/create-announcement/types";
import { RootState } from "@/store";

interface IInitialState {
  announcementData: ICreateAnnouncement | null;
  chosenPlan: IPlanOption | null;
  filteredAnnouncements: IFilteredAnnouncement[] | [];
}

const initialState: IInitialState = {
    announcementData: null,
    chosenPlan: null,
    filteredAnnouncements: [],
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
    },
    setFilteredAnnouncements(state, action: PayloadAction<IFilteredAnnouncement[]>) {
     state.filteredAnnouncements = action.payload; 
    }
  },
});

export const selectAnnouncementData = (state: RootState) => state.announcement.announcementData;
export const selectChosenPlan = (state: RootState) => state.announcement.chosenPlan;
export const selectFilteredAnnouncements = (state: RootState) => state.announcement.filteredAnnouncements;

export const { setAnnouncementData, setChosenPlan, setFilteredAnnouncements } = announcementSlice.actions;

export default announcementSlice.reducer;
