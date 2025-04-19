import React, { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { useParams } from "react-router-dom";
import MosqueHeader from "./MosqueHeader";
import MosqueList from "./MosqueList";
import { Container, Box, CircularProgress, Typography } from "@mui/material";
import { GET_MOSQUES, GET_PREFECTURES } from "./mosqueQueries";

const MosqueLayout = () => {
  const { countryId } = useParams();
  const [offset, setOffset] = useState(0);
  const [selectedPrefectures, setSelectedPrefectures] = useState([]);
  const limit = 15;
  useEffect(() => {
    setSelectedPrefectures([]);
    setOffset(0);
  }, [countryId]);
  const {
    loading: loadingMosques,
    error: errorMosques,
    data: dataMosques,
  } = useQuery(GET_MOSQUES, {
    variables: {
      country: countryId,
      prefectures: selectedPrefectures,
      limit,
      offset,
    },
  });

  const {
    loading: loadingPrefectures,
    error: errorPrefectures,
    data: dataPrefectures,
  } = useQuery(GET_PREFECTURES, {
    variables: { country: countryId },
  });

  const handleNextPage = () => setOffset(offset + limit);
  const handlePrevPage = () => setOffset(Math.max(offset - limit, 0));

  const handlePrefectureToggle = (prefecture) => {
    setSelectedPrefectures((prev) =>
      prev.includes(prefecture)
        ? prev.filter((item) => item !== prefecture)
        : [...prev, prefecture]
    );
    setOffset(0);
  };

  const isLoading = loadingMosques || loadingPrefectures;
  const error = errorMosques || errorPrefectures;

  return (
    <>
      <MosqueHeader />
      <Container sx={{ mt: 4 }}>
        {isLoading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              minHeight: "50vh",
              alignItems: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : error ? (
          <Typography color="error" sx={{ textAlign: "center", mt: 4 }}>
            Error: {error.message}
          </Typography>
        ) : (
          <MosqueList
            mosques={dataMosques?.mosques || []}
            prefectures={[
              ...new Set(
                dataPrefectures?.allMosques?.map((m) => m.prefecture) || []
              ),
            ]}
            countryId={countryId}
            selectedPrefectures={selectedPrefectures}
            onPrefectureToggle={handlePrefectureToggle}
            onNextPage={handleNextPage}
            onPrevPage={handlePrevPage}
            hasMore={dataMosques?.mosques?.length === limit}
            offset={offset}
          />
        )}
      </Container>
    </>
  );
};

export default MosqueLayout;
