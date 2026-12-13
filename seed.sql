-- 13 Contractors & 18 Bengaluru Road Segments for Pothole Tracker
INSERT INTO contractors (id, name, code, rating, score, active_segments, avg_resolution_days, contact_email) VALUES
  ('ctr-apex', 'Apex Civil Works', 'CTR-01', 'AA', 89.5, 2, 2.8, 'dispatch@apexcivil.example.com'),
  ('ctr-metro', 'Metro Infra Paving', 'CTR-02', 'A', 82.0, 2, 3.6, 'ops@metroinfra.example.com'),
  ('ctr-kaveri', 'Kaveri Roadways Ltd', 'CTR-03', 'BBB', 74.0, 2, 4.9, 'repairs@kaveriroads.example.com'),
  ('ctr-deccan', 'Deccan Asphalt Co', 'CTR-04', 'CC', 42.5, 2, 8.2, 'support@deccanasphalt.example.com'),
  ('ctr-nandi', 'Nandi Highway Builders', 'CTR-05', 'AAA', 95.0, 1, 1.9, 'ops@nandihighways.example.com'),
  ('ctr-karnataka', 'Karnataka Surface Tech', 'CTR-06', 'AA', 88.0, 1, 2.6, 'team@karnatakasurface.example.com'),
  ('ctr-vidhana', 'Vidhana Urban Roads', 'CTR-07', 'A', 81.5, 1, 3.4, 'repairs@vidhanaurban.example.com'),
  ('ctr-sahara', 'Sahyadri Civil Corp', 'CTR-08', 'BBB', 73.0, 1, 4.7, 'desk@sahyadricivil.example.com'),
  ('ctr-tungabhadra', 'Tungabhadra Paving Co', 'CTR-09', 'BB', 66.5, 1, 5.4, 'ops@tungabhadrapaving.example.com'),
  ('ctr-malnad', 'Malnad Bitumen Works', 'CTR-10', 'B', 58.0, 1, 6.3, 'field@malnadbitumen.example.com'),
  ('ctr-varthur', 'Varthur Infra Solutions', 'CTR-11', 'CCC', 48.5, 1, 7.5, 'alerts@varthurinfra.example.com'),
  ('ctr-yelahanka', 'Yelahanka Roadways', 'CTR-12', 'BB', 65.0, 1, 5.1, 'dispatch@yelahankaroads.example.com'),
  ('ctr-peenya', 'Peenya Industrial Paving', 'CTR-13', 'C', 31.0, 2, 9.8, 'support@peenyapaving.example.com')
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  rating = excluded.rating,
  score = excluded.score,
  active_segments = excluded.active_segments,
  avg_resolution_days = excluded.avg_resolution_days;

INSERT INTO road_segments (id, name, contractor_id, lat, lng, radius_km, rating) VALUES
  ('seg-indiranagar', '100 Feet Road & Indiranagar Corridor', 'ctr-apex', 12.9784, 77.6408, 3.0, 'AA'),
  ('seg-mgroad', 'MG Road & Central Business District', 'ctr-apex', 12.9756, 77.6066, 2.5, 'AA'),
  ('seg-koramangala', 'Koramangala 80 Feet Road & Inner Ring', 'ctr-metro', 12.9352, 77.6245, 3.2, 'A'),
  ('seg-kengeri', 'Kengeri & Mysore Road Stretch', 'ctr-metro', 12.8634, 77.4386, 4.0, 'A'),
  ('seg-whitefield', 'Whitefield Main Road & ITPL', 'ctr-kaveri', 12.9698, 77.7500, 4.5, 'BBB'),
  ('seg-krpuram', 'KR Puram & Old Madras Road', 'ctr-kaveri', 13.0012, 77.6953, 3.5, 'BBB'),
  ('seg-bellandur', 'Outer Ring Road — Bellandur Stretch', 'ctr-deccan', 12.9279, 77.6762, 4.0, 'CC'),
  ('seg-marathahalli', 'Marathahalli Bridge & Kundalahalli', 'ctr-deccan', 12.9592, 77.6974, 3.5, 'CC'),
  ('seg-jayanagar', 'Jayanagar 4th Block Arterial', 'ctr-nandi', 12.9250, 77.5938, 3.0, 'AAA'),
  ('seg-malleswaram', 'Malleswaram Sampige Road', 'ctr-karnataka', 13.0031, 77.5643, 2.8, 'AA'),
  ('seg-hsr', 'HSR Layout 27th Main Road', 'ctr-vidhana', 12.9116, 77.6389, 3.0, 'A'),
  ('seg-jpnagar', 'JP Nagar & Bannerghatta Link', 'ctr-sahara', 12.9063, 77.5857, 3.2, 'BBB'),
  ('seg-banashankari', 'Banashankari Ring Road', 'ctr-tungabhadra', 12.9255, 77.5468, 3.5, 'BB'),
  ('seg-hebbal', 'Hebbal Flyover & Bellary Road', 'ctr-malnad', 13.0358, 77.5970, 3.5, 'B'),
  ('seg-ecity', 'Electronic City Phase 1 Elevated Link', 'ctr-varthur', 12.8452, 77.6602, 4.0, 'CCC'),
  ('seg-yelahanka', 'Yelahanka New Town Main Road', 'ctr-yelahanka', 13.1007, 77.5963, 3.8, 'BB'),
  ('seg-peenya', 'Peenya Industrial Area & Tumkur Road', 'ctr-peenya', 13.0285, 77.5197, 4.0, 'C'),
  ('seg-rajajinagar', 'Rajajinagar Dr Rajkumar Road', 'ctr-peenya', 12.9982, 77.5530, 3.0, 'C')
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  contractor_id = excluded.contractor_id,
  lat = excluded.lat,
  lng = excluded.lng,
  rating = excluded.rating;
