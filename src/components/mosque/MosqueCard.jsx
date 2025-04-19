import React from "react";
import { Grid, Typography, Box } from "@mui/material";
import MosqueCard from "./MosqueCard";
import PaginationControls from "../common-component/PaginationControls";

const MosqueList = ({
  mosques,
  countryId,
  hasMore,
  onNextPage,
  onPrevPage,
  offset,
}) => {
  return (
    <Box sx={{ width: "100%" }}>
      {mosques?.length === 0 ? (
        <Typography
          variant="body1"
          sx={{
            fontFamily: "Poppins, sans-serif",
            textAlign: "center",
            my: 4,
          }}
        >
          No mosques found
        </Typography>
      ) : (
        <>
          <Grid
            container
            spacing={3}
            sx={{
              justifyContent: { xs: "center", sm: "flex-start" },
              "& > .MuiGrid-item": {
                display: "flex",
                justifyContent: "center",
              },
            }}
          >
            {mosques?.map((mosque) => (
              <Grid item key={mosque._id} xs={12} sm={6} md={6} lg={4}>
                <MosqueCard mosque={mosque} countryId={countryId} />
              </Grid>
            ))}
          </Grid>
          <Box sx={{ mt: 4, mb: 2, display: "flex", justifyContent: "center" }}>
            <PaginationControls
              hasMore={hasMore}
              onNextPage={onNextPage}
              onPrevPage={onPrevPage}
              offset={offset}
            />
          </Box>
        </>
      )}
    </Box>
  );
};

export default MosqueList;
