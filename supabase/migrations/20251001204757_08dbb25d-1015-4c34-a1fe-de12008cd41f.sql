-- First, clear existing categories and products
DELETE FROM products;
DELETE FROM categories;

-- Create main categories
INSERT INTO categories (id, name, description, parent_id, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Building Materials', 'Essential materials for construction and renovation projects', NULL, true),
  ('22222222-2222-2222-2222-222222222222', 'Bathrooms & Kitchens', 'Complete range of bathroom and kitchen solutions', NULL, true),
  ('33333333-3333-3333-3333-333333333333', 'Tools & Equipment', 'Professional and DIY tools for every job', NULL, true),
  ('44444444-4444-4444-4444-444444444444', 'Plumbing & Heating', 'Everything for plumbing and heating systems', NULL, true),
  ('55555555-5555-5555-5555-555555555555', 'Electrical & Lighting', 'Electrical supplies and lighting solutions', NULL, true),
  ('66666666-6666-6666-6666-666666666666', 'Paint, Decorating & Interiors', 'Paint, wallpaper, flooring and interior furnishings', NULL, true),
  ('77777777-7777-7777-7777-777777777777', 'Outdoor & Garden', 'Garden buildings, landscaping and outdoor products', NULL, true),
  ('88888888-8888-8888-8888-888888888888', 'Hardware & Fixings', 'Fixings, fasteners and hardware essentials', NULL, true);

-- Building Materials subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Sheet Materials', 'Plywood, MDF, plasterboard and more', '11111111-1111-1111-1111-111111111111', true),
  ('Timber & Joinery', 'Construction timber and joinery products', '11111111-1111-1111-1111-111111111111', true),
  ('Insulation', 'Thermal and acoustic insulation materials', '11111111-1111-1111-1111-111111111111', true),
  ('Plaster & Plasterboard', 'Plastering materials and boards', '11111111-1111-1111-1111-111111111111', true),
  ('Cement/Mortar/Aggregates', 'Building cement, mortar and aggregates', '11111111-1111-1111-1111-111111111111', true),
  ('Bricks/Blocks/Lintels', 'Bricks, blocks and structural supports', '11111111-1111-1111-1111-111111111111', true);

-- Bathrooms & Kitchens subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Bathroom Suites', 'Complete bathroom suite packages', '22222222-2222-2222-2222-222222222222', true),
  ('Toilets/Basins/Pedestals', 'WCs, basins and pedestals', '22222222-2222-2222-2222-222222222222', true),
  ('Baths & Showers', 'Baths, shower enclosures and trays', '22222222-2222-2222-2222-222222222222', true),
  ('Taps & Mixers', 'Kitchen and bathroom taps and mixers', '22222222-2222-2222-2222-222222222222', true),
  ('Kitchen Units & Worktops', 'Kitchen cabinets and worktop surfaces', '22222222-2222-2222-2222-222222222222', true),
  ('Sinks & Taps', 'Kitchen sinks and tap fittings', '22222222-2222-2222-2222-222222222222', true);

-- Tools & Equipment subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Power Tools', 'Drills, saws, sanders and power equipment', '33333333-3333-3333-3333-333333333333', true),
  ('Hand Tools', 'Hammers, screwdrivers, wrenches and more', '33333333-3333-3333-3333-333333333333', true),
  ('Measuring & Levels', 'Measuring tapes, levels and laser tools', '33333333-3333-3333-3333-333333333333', true),
  ('Tool Storage', 'Toolboxes, bags and storage solutions', '33333333-3333-3333-3333-333333333333', true),
  ('Ladders & Work Platforms', 'Ladders, steps and working platforms', '33333333-3333-3333-3333-333333333333', true),
  ('Safety Equipment', 'PPE and safety gear', '33333333-3333-3333-3333-333333333333', true);

-- Plumbing & Heating subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Pipes & Fittings', 'Copper, plastic pipes and fittings', '44444444-4444-4444-4444-444444444444', true),
  ('Boilers & Water Heaters', 'Boilers and hot water systems', '44444444-4444-4444-4444-444444444444', true),
  ('Radiators & Towel Rails', 'Central heating radiators and rails', '44444444-4444-4444-4444-444444444444', true),
  ('Plumbing Tools', 'Spanners, pipe cutters and plumbing tools', '44444444-4444-4444-4444-444444444444', true),
  ('Showers & Pumps', 'Shower units and water pumps', '44444444-4444-4444-4444-444444444444', true),
  ('Heating Controls', 'Thermostats and heating controls', '44444444-4444-4444-4444-444444444444', true);

-- Electrical & Lighting subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Cables & Fittings', 'Electrical cables and conduits', '55555555-5555-5555-5555-555555555555', true),
  ('Sockets & Switches', 'Power sockets and light switches', '55555555-5555-5555-5555-555555555555', true),
  ('Lighting', 'Indoor and outdoor lighting fixtures', '55555555-5555-5555-5555-555555555555', true),
  ('Smart Home Devices', 'Smart switches, sensors and controls', '55555555-5555-5555-5555-555555555555', true),
  ('Circuit Protection', 'MCBs, RCDs and consumer units', '55555555-5555-5555-5555-555555555555', true),
  ('Batteries & Chargers', 'Batteries and charging solutions', '55555555-5555-5555-5555-555555555555', true);

-- Paint, Decorating & Interiors subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Paint & Primers', 'Emulsion, gloss, primer and specialist paints', '66666666-6666-6666-6666-666666666666', true),
  ('Wallpaper', 'Wallpaper and wall coverings', '66666666-6666-6666-6666-666666666666', true),
  ('Flooring', 'Laminate, vinyl, carpet and tiles', '66666666-6666-6666-6666-666666666666', true),
  ('Doors & Furniture', 'Internal doors and furniture', '66666666-6666-6666-6666-666666666666', true),
  ('Windows & Glazing', 'Windows, glass and glazing supplies', '66666666-6666-6666-6666-666666666666', true),
  ('Storage & Shelving', 'Shelving units and storage solutions', '66666666-6666-6666-6666-666666666666', true);

-- Outdoor & Garden subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Garden Buildings', 'Sheds, summerhouses and workshops', '77777777-7777-7777-7777-777777777777', true),
  ('Fencing/Decking/Landscaping', 'Fencing panels, decking and landscaping', '77777777-7777-7777-7777-777777777777', true),
  ('Outdoor Furniture', 'Garden furniture and accessories', '77777777-7777-7777-7777-777777777777', true),
  ('Garden Tools', 'Spades, rakes and garden hand tools', '77777777-7777-7777-7777-777777777777', true),
  ('Lawnmowers/Power Equipment', 'Mowers, strimmers and power tools', '77777777-7777-7777-7777-777777777777', true),
  ('Outdoor Lighting', 'Garden and security lighting', '77777777-7777-7777-7777-777777777777', true);

-- Hardware & Fixings subcategories
INSERT INTO categories (name, description, parent_id, is_active) VALUES
  ('Nails/Screws/Fixings', 'Screws, nails, bolts and fixings', '88888888-8888-8888-8888-888888888888', true),
  ('Hinges/Brackets', 'Door hinges and brackets', '88888888-8888-8888-8888-888888888888', true),
  ('Locks & Security', 'Locks, padlocks and security hardware', '88888888-8888-8888-8888-888888888888', true),
  ('Adhesives & Sealants', 'Glues, adhesives and sealants', '88888888-8888-8888-8888-888888888888', true),
  ('Ironmongery', 'Handles, knobs and door furniture', '88888888-8888-8888-8888-888888888888', true),
  ('Casters & Wheels', 'Castors and wheel fittings', '88888888-8888-8888-8888-888888888888', true);