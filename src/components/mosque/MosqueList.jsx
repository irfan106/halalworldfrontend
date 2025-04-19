import React from "react";
import { Grid, Typography, Box } from "@mui/material";
import MosqueCard from "./MosqueCard";
import PaginationControls from "../shared/PaginationControls";
import DisclaimerAlert from "../shared/DisclaimerAlert";
import PrefectureFilter from "../restaurant/PrefectureFilter";

const MosqueList = ({
  mosques,
  prefectures,
  countryId,
  selectedPrefectures,
  onPrefectureToggle,
  onNextPage,
  onPrevPage,
  hasMore,
  offset,
}) => {
  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <DisclaimerAlert message="Please note that the images used below are for demonstration purposes only and do not represent the actual mosques." />
      </Grid>
      <Grid item xs={12} md={3}>
        <PrefectureFilter
          prefectures={prefectures}
          selectedPrefectures={selectedPrefectures}
          onToggle={onPrefectureToggle}
        />
      </Grid>
      <Grid item xs={12} md={9}>
        {mosques.length === 0 ? (
          <Typography
            variant="body1"
            sx={{ fontFamily: "Poppins, sans-serif" }}
          >
            No mosques found for this country or prefecture
          </Typography>
        ) : (
          <>
            <Grid container spacing={3}>
              {mosques.map((mosque) => (
                <Grid item xs={12} sm={6} md={4} key={mosque._id}>
                  <MosqueCard mosque={mosque} countryId={countryId} />
                </Grid>
              ))}
            </Grid>
            <PaginationControls
              onPrev={onPrevPage}
              onNext={onNextPage}
              hasMore={hasMore}
              offset={offset}
            />
          </>
        )}
      </Grid>
    </Grid>
  );
};

export default MosqueList;
