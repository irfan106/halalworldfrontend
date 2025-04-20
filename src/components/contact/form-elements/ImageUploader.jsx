import { Button, Box, IconButton, CardMedia } from "@mui/material";
import { CloudUpload, Delete } from "@mui/icons-material";

export const ImageUploader = ({ images, onAdd, onRemove }) => {
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map((file) => URL.createObjectURL(file));
    onAdd(newImages);
  };

  return (
    <>
      <input
        accept="image/*"
        style={{ display: "none" }}
        id="image-upload"
        type="file"
        multiple
        onChange={handleImageUpload}
      />
      <label htmlFor="image-upload">
        <Button
          variant="outlined"
          component="span"
          startIcon={<CloudUpload />}
          sx={{ mr: 2 }}
        >
          Upload Images
        </Button>
      </label>

      <Box sx={{ display: "flex", flexWrap: "wrap", mt: 2 }}>
        {images?.map((img, index) => (
          <Box
            key={index}
            sx={{
              position: "relative",
              m: 1,
              "&:hover .delete-btn": { opacity: 1 },
            }}
          >
            <CardMedia
              component="img"
              image={img}
              sx={{
                width: 100,
                height: 100,
                objectFit: "cover",
                borderRadius: 1,
              }}
            />
            <IconButton
              className="delete-btn"
              onClick={() => onRemove(index)}
              sx={{
                position: "absolute",
                top: 4,
                right: 4,
                backgroundColor: "rgba(0,0,0,0.5)",
                color: "white",
                opacity: 0,
                transition: "opacity 0.3s",
                "&:hover": { backgroundColor: "rgba(0,0,0,0.7)" },
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Box>
    </>
  );
};
