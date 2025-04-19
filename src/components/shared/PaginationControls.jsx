import { Box, Button } from "@mui/material";

const PaginationControls = ({ onPrev, onNext, hasMore, offset }) => {
  return (
    <Box sx={{ mt: 4, textAlign: "center" }}>
      <Button
        variant="contained"
        onClick={onPrev}
        disabled={offset === 0}
        sx={{
          fontFamily: "Poppins, sans-serif",
          bgcolor: "primary.main",
          mr: 2,
        }}
      >
        Previous Page
      </Button>
      <Button
        variant="contained"
        onClick={onNext}
        disabled={!hasMore}
        sx={{
          fontFamily: "Poppins, sans-serif",
          bgcolor: "primary.main",
        }}
      >
        Next Page
      </Button>
    </Box>
  );
};

export default PaginationControls;
