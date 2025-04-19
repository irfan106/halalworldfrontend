import React from 'react';
import { Container, Typography, Divider } from '@mui/material';

const About = () => {
  return (
    <Container sx={{ mt: 12, mb: 6, fontFamily: 'Poppins, sans-serif' }}>
      <Typography variant="h2" gutterBottom>
        Welcome to Halal World
      </Typography>
      <Typography variant="body1" paragraph>
        Halal World is your ultimate guide for Muslim travelers seeking halal restaurants, mosques, and halal-certified products around the world. Whether you're exploring India, South Korea, Japan, or any other country, we're here to help you find halal options wherever your travels take you.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Typography variant="h4" gutterBottom>
        Our Mission
      </Typography>
      <Typography variant="body1" paragraph>
        At Halal World, our mission is to make halal travel accessible and enjoyable for Muslims everywhere. We believe that everyone should be able to explore the world without compromising their religious beliefs or dietary restrictions.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Typography variant="h4" gutterBottom>
        What We Offer
      </Typography>
      <Typography variant="body1" paragraph>
        Halal World offers a comprehensive database of halal restaurants and mosques in various countries. Our platform provides detailed information about each establishment, including location, menu options, prayer facilities, and user reviews.
      </Typography>
      <Typography variant="body1" paragraph>
        In addition to restaurant and mosque listings, we also offer an E Number checker tool. This tool allows users to verify if a food product is halal by checking its E number against our database of halal-certified ingredients.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Typography variant="h4" gutterBottom>
        Our Vision
      </Typography>
      <Typography variant="body1" paragraph>
        Our vision is to become the go-to platform for all halal lifestyle needs, empowering Muslim travelers and communities to explore the world confidently and comfortably.
      </Typography>
    </Container>
  );
};

export default About;
