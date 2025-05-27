import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { IAnnouncementsParams, ICreateAnnouncement, IFilteredAnnouncement, IPlanOption } from "@/app/create-announcement/types";
import { RootState } from "@/store";

interface IInitialState {
  announcementData: ICreateAnnouncement | null;
  chosenPlan: IPlanOption | null;
  filteredAnnouncements: IFilteredAnnouncement[] | [];
  filterParams: IAnnouncementsParams | null;
}

const initialState: IInitialState = {
  announcementData: null,
  chosenPlan: null,
  filteredAnnouncements: [],
  filterParams: null,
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
    setFilterParams(state, action: PayloadAction<IAnnouncementsParams | null>) {
      state.filterParams = action.payload;
    },
    setFilteredAnnouncements(state, action: PayloadAction<IFilteredAnnouncement[]>) {
      state.filteredAnnouncements = action.payload;
    }
  },
});

export const selectAnnouncementData = (state: RootState) => state.announcement.announcementData;
export const selectChosenPlan = (state: RootState) => state.announcement.chosenPlan;
export const selectFilteredAnnouncements = (state: RootState) => state.announcement.filteredAnnouncements;
export const selectFilterParams = (state: RootState) => state.announcement.filterParams;

export const { setAnnouncementData, setChosenPlan, setFilteredAnnouncements, setFilterParams } = announcementSlice.actions;

export default announcementSlice.reducer;
