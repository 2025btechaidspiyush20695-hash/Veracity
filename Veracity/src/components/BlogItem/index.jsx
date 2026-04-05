import React from "react";
import Slider from "react-slick";
import {
  Box,
  Container,
  Typography,
  Card,
  CardMedia,
  CardContent,
  Button
} from "@mui/material";
import { FaRegClock } from "react-icons/fa";

// slick css (import once, e.g. in this file or in your global CSS entry)
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from "react-router-dom";

const blogData = [
  {
    id: 1,
    image: "https://static.wixstatic.com/media/4038a7_3b0de209959746cf9c44bed01317bac2~mv2.png/v1/fill/w_1022,h_768,fp_0.50_0.50,q_95,enc_avif,quality_auto/4038a7_3b0de209959746cf9c44bed01317bac2~mv2.png",
    date: "5 April, 2023",
    title: "Mastering Sync Licensing: Essential Steps to Organize Your Music Catalog for Success",
    desc: "Sync licensing offers musicians and composers a powerful way to earn inco..."
  },
  {
    id: 2,
    image: "https://static.wixstatic.com/media/4038a7_0e69c93aaa4c4684adbb6b87199908eb~mv2.webp/v1/fill/w_925,h_520,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/4038a7_0e69c93aaa4c4684adbb6b87199908eb~mv2.webp",
    date: "3 April, 2023",
    title: "Unleashing Creativity: How Community-Driven Music Festivals Ignite Inspiration and Unite Fans",
    desc: "Music has an extraordinary ability to connect and inspire us, forming bonds across generations, backgrounds, and cultures. Community-driven music festivals serve as vibrant..."
  },
  {
    id: 3,
    image: "https://static.wixstatic.com/media/4038a7_6eb9bc96052142e5adb777faff65ba01~mv2.png/v1/fill/w_888,h_508,al_c,lg_1,q_90,enc_avif,quality_auto/4038a7_6eb9bc96052142e5adb777faff65ba01~mv2.png",
    date: "1 April, 2023",
    title: "How to Create Your Own Radio Show A Step by Step Guide",
    desc: "Starting your own radio show might sound like a big challenge, but it’s actually a fun and rewarding project you can tackle with the right plan. Wheath..."
  },
  {
    id: 4,
    image: "https://static.wixstatic.com/media/4038a7_79462a2d05de47209d79c7360849531b~mv2.png/v1/fill/w_888,h_508,al_c,lg_1,q_90,enc_avif,quality_auto/4038a7_79462a2d05de47209d79c7360849531b~mv2.png",
    date: "28 March, 2023",
    title: "Essential Guide to Crafting the Perfect One Sheet for Artists Radio Hosts and Podcasters",
    desc: "Creating a one sheet is a powerful way to introduce yourself and your work to potential collaborators, venues, sponsors, or media outlets. Whether you are an artist, rad..."
  },
  {
    id: 5,
    image: "https://static.wixstatic.com/media/4038a7_69924805a634405e865bcb32a007c5d6~mv2.png/v1/fill/w_888,h_508,al_c,lg_1,q_90,enc_avif,quality_auto/4038a7_69924805a634405e865bcb32a007c5d6~mv2.png",
    date: "20 March, 2023",
    title: "Staying Relevant as an Artist in the Age of AI Innovation",
    desc: "The rise of artificial intelligence has transformed many creative fields, leaving artists wondering how to maintain their place in this rapidly changing landsc..."
  }
  // add more items as you like
];

const BlogItem = () => {
  const settings = {
    dots: false,
    infinite: true,
    speed: 600,
    slidesToShow: 3,         // show 3 per row (desktop)
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1
        }
      }
    ]
  };

  return (
    <Box sx={{ py: 2, background: "#faf7f6" }} style={{ background:'white',paddingLeft:'-1cm'}}>
      <Container maxWidth="lg">
        <Typography
          variant="h5"
          sx={{ textAlign: "left", fontWeight: 500, mb: 5 }}
          
        >
          From the Blog :
        </Typography>

        {/* Slider */}
        <Slider {...settings}>
          {blogData.map((blog) => (
            <Box key={blog.id} sx={{ px: 1 }}>
              <Card sx={{ boxShadow: 2, borderRadius: 2 }}>
                <CardMedia
                  component="img"
                  height="220"
                  image={blog.image}
                  alt={blog.title}
                  sx={{ objectFit: "cover" }}
                />

                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      color: "#d3543b",
                      fontSize: 14,
                      mb: 1
                    }}
                  >
                    <FaRegClock />
                    <span>{blog.date}</span>
                  </Box>

                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {blog.title}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {blog.desc}
                  </Typography>

                  <Button
                    component={Link}
                    sx={{ color: "#d3543b", fontWeight: 700, p: 0 }}
                  >
                    READ MORE
                  </Button>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Slider>
      </Container>
    </Box>
  );
};

export default BlogItem;