import React from 'react';
import { Card, CardHeader, CardContent, Skeleton, Box } from '@mui/material';

const SkeletonLoader = ({ count = 3 }) => {
  const items = Array.from(new Array(count));

  return (
    <>
      {items.map((_, index) => (
        <Card key={index} sx={{ mb: 3, border: '1px solid #e2e8f0' }}>
          <CardHeader
            avatar={
              <Skeleton animation="wave" variant="circular" width={40} height={40} />
            }
            title={
              <Skeleton
                animation="wave"
                height={10}
                width="30%"
                style={{ marginBottom: 6 }}
              />
            }
            subheader={<Skeleton animation="wave" height={10} width="15%" />}
          />
          <CardContent sx={{ pt: 0 }}>
            <Skeleton animation="wave" height={12} style={{ marginBottom: 6 }} />
            <Skeleton animation="wave" height={12} width="80%" style={{ marginBottom: 12 }} />
            <Skeleton animation="wave" variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default SkeletonLoader;
