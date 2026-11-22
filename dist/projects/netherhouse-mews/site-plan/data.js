(() => {
  const houses = [
    {
      code: 'Type 01 · Plots 1 & 2',
      name: 'The Hillside',
      key: 'hillside',
      imageWidth: 1600,
      gia: 243.5,
      sqft: '2,621 sq ft',
      extraRooms: 'Office and cinema',
      desc: 'A mirrored pair of split-level homes stepping down the hillside over three levels. Each has a glazed gable, cantilevered balconies, a 48 m² kitchen and dining hall, and a lower-ground cinema.',
    },
    {
      code: 'Type 02 · Plot 3',
      name: 'The Meadow',
      key: 'meadow',
      imageWidth: 1448,
      gia: 205.1,
      sqft: '2,208 sq ft',
      extraRooms: 'Office',
      desc: 'A two-storey home with brickwork and dark standing-seam cladding. Its 55 m² open-plan kitchen and dining room faces south.',
    },
    {
      code: 'Type 03 · Plot 4',
      name: 'The Ridge',
      key: 'ridge',
      imageWidth: 1491,
      gia: 231.3,
      sqft: '2,490 sq ft',
      extraRooms: 'Office and cinema',
      desc: 'A three-level split-section home at the eastern edge of the mews. It has a double-height glazed gable, balconies at bedroom level, a lower-ground cinema and a detached double garage.',
    },
  ].map(house => ({
    ...house,
    beds: '5 bedrooms',
    giaM2: house.gia + ' m²',
    video: 'card-' + house.key + '.mp4',
    facts: [
      ['Bedrooms', '5 + ' + house.extraRooms],
      ['Gross internal area', house.gia + ' m² / ' + house.sqft],
      ['Bathrooms', 'Family bathroom + 3 en suites + WC'],
      ['Garage', 'Double · 36 m² / 388 sq ft'],
    ],
    media: [
      { label: 'Front view', file: house.key + '-front.webp' },
      { label: 'Rear view', file: house.key + '-rear.webp' },
      { label: 'Floor plans', file: house.key + '-floor.webp' },
      { label: 'Elevations', file: house.key + '-elev.webp' },
    ],
  }));

  const positions = [
    [0, '29%', '58%', '37.3%', '64%'],
    [0, '39%', '58%', '54%', '60%'],
    [1, '55%', '36%', '65%', '43%'],
    [2, '65%', '35%', '75.5%', '43%'],
  ];

  window.portfolioHouseTypes = houses;
  window.portfolioPlots = positions.map(([houseIndex, px, py, aerialX, aerialY], index) => {
    const { name, facts, media, video, desc } = houses[houseIndex];
    return { id: index + 1, panelTitle: 'Plot ' + (index + 1), name, facts, media, video, desc, px, py, aerialX, aerialY };
  });
})();
