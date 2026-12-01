-- SAMMA SKYLINE — seed: migrate the 9 live sample listings into the database.
-- Idempotent: skips titles that already exist.

insert into public.properties (title, location, city, type, status, price, beds, baths, size, image, description, featured, badge)
select * from (values
  ('4 Bedroom Stone Maisonette, All Ensuite','Kiambu Road, Kiambu','Kiambu','Residential','For Sale','Kshs 16,000,000',4,4,'50 x 100 ft','assets/images/houses/kiambu-1.jpg','Stone-clad maisonette with family lounge, DSQ, gated parking and landscaped frontage on a quarter-acre compound.',true,'FOR SALE'),
  ('Skyline Residences Apartment','Kilimani, Nairobi','Nairobi','Apartments','For Sale','Kshs 12,500,000',2,2,'1288 sq ft','assets/images/houses/kilimani-2.jpg','Contemporary high-rise apartment with rooftop gardens, lift access, retail podium and 24/7 security.',true,'FOR SALE'),
  ('Balcony View 1 Bedroom Apartment','Parklands, Nairobi','Nairobi','Apartments','To Let','Kshs 35,000 / month',1,1,'620 sq ft','assets/images/houses/kilimani-1.jpg','Bright one bedroom unit with panoramic city-view balcony, close to Parklands amenities, borehole and backup power.',true,'TO LET'),
  ('3 Bedroom Apartment, Master Ensuite','Ruiru Breeze, Ruiru','Ruiru','Apartments','To Let','Kshs 45,000 / month',3,3,'1100 sq ft','assets/images/houses/ruiru-2.jpg','Family apartment in a gated block with fitted kitchen, balconies, children''s play area and ample parking.',true,'TO LET'),
  ('7 Acres Prime Land, Bob Harris Farm','Bob Harris, Kiambu County','Kiambu','Land','For Sale','Kshs 210,000,000',0,0,'7 acres','assets/images/houses/juja-1.jpg','Level land along an established maisonette estate corridor with road frontage, water on site and development potential.',true,'FOR SALE'),
  ('5 Bedroom Mansion with Fountain Court','Runda, Nairobi','Nairobi','Residential','For Sale','Kshs 58,000,000',5,4,'3/4 acre','assets/images/houses/nairobi-3.jpg','Grand family mansion with columned facade, fountain courtyard, staff quarters and mature gardens in a leafy enclave.',true,'FOR SALE'),
  ('3 Bedroom Bungalow on 50 x 100 Plot','Joska, Malili','Machakos','Residential','For Sale','Kshs 6,800,000',3,2,'50 x 100 ft','assets/images/houses/juja-2.jpg','Starter family bungalow with tiled roof, corner windows and ready title deed along Kangundo Road.',false,'FOR SALE'),
  ('Gated Apartment Block Units','Ruiru Town, Ruiru','Ruiru','Apartments','To Let','Kshs 28,000 / month',2,1,'850 sq ft','assets/images/houses/ruiru-3.jpg','Modern units in a gated court with controlled access, parking bay and rooftop water storage.',false,'TO LET'),
  ('Garden Villa with Paved Court','Kiambu Ridge, Kiambu','Kiambu','Residential','For Sale','Kshs 19,500,000',3,2,'1/8 acre','assets/images/houses/kiambu-3.jpg','Neat garden villa with pitched tile roof, manicured lawn and secure perimeter wall.',false,'FOR SALE')
) as s(title, location, city, type, status, price, beds, baths, size, image, description, featured, badge)
where not exists (select 1 from public.properties p where p.title = s.title);
