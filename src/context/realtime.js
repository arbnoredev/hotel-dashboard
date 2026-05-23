import React, { createContext, useContext, useMemo, useReducer } from "react";
import PropTypes from "prop-types";

const RealtimeContext = createContext(null);
RealtimeContext.displayName = "RealtimeContext";

const initialState = {
  newBookingsCount: 0,
  lastSeenBookingId: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_LAST_SEEN_BOOKING_ID":
      return { ...state, lastSeenBookingId: action.value };
    case "INCREMENT_NEW_BOOKINGS":
      return { ...state, newBookingsCount: state.newBookingsCount + (action.value || 0) };
    case "RESET_NEW_BOOKINGS":
      return { ...state, newBookingsCount: 0 };
    default:
      throw new Error(`Unhandled action type: ${action.type}`);
  }
}

export function RealtimeProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

RealtimeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error("useRealtime must be used inside RealtimeProvider");
  return ctx;
}

// action helpers
export const setLastSeenBookingId = (dispatch, value) =>
  dispatch({ type: "SET_LAST_SEEN_BOOKING_ID", value });

export const incrementNewBookings = (dispatch, value) =>
  dispatch({ type: "INCREMENT_NEW_BOOKINGS", value });

export const resetNewBookings = (dispatch) => dispatch({ type: "RESET_NEW_BOOKINGS" });
