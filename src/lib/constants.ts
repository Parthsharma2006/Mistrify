import type { ServiceCategoryInfo, TimeSlotOption } from "@/types";

export interface LocalityItem {
  name: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
}

export const LOCALITIES: LocalityItem[] = [
  // Maharashtra (All Major & District Cities + Mumbai/Pune Localities)
  { name: "Mumbai", city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777 },
  { name: "Bandra West", city: "Mumbai", state: "Maharashtra", lat: 19.0596, lng: 72.8295 },
  { name: "Andheri West", city: "Mumbai", state: "Maharashtra", lat: 19.1363, lng: 72.8277 },
  { name: "Powai", city: "Mumbai", state: "Maharashtra", lat: 19.1176, lng: 72.906 },
  { name: "Lower Parel", city: "Mumbai", state: "Maharashtra", lat: 18.9977, lng: 72.8376 },
  { name: "Dadar", city: "Mumbai", state: "Maharashtra", lat: 19.0178, lng: 72.8478 },
  { name: "Borivali", city: "Mumbai", state: "Maharashtra", lat: 19.2307, lng: 72.8567 },
  { name: "Navi Mumbai", city: "Navi Mumbai", state: "Maharashtra", lat: 19.033, lng: 73.0297 },
  { name: "Thane", city: "Thane", state: "Maharashtra", lat: 19.2183, lng: 72.9781 },
  { name: "Kalyan-Dombivli", city: "Kalyan-Dombivli", state: "Maharashtra", lat: 19.2403, lng: 73.1305 },
  { name: "Vasai-Virar", city: "Vasai-Virar", state: "Maharashtra", lat: 19.3919, lng: 72.8397 },
  { name: "Mira-Bhayandar", city: "Mira-Bhayandar", state: "Maharashtra", lat: 19.2952, lng: 72.8544 },
  { name: "Panvel", city: "Panvel", state: "Maharashtra", lat: 18.9894, lng: 73.1175 },
  { name: "Palghar", city: "Palghar", state: "Maharashtra", lat: 19.6967, lng: 72.7699 },
  { name: "Pune", city: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { name: "Kothrud", city: "Pune", state: "Maharashtra", lat: 18.5074, lng: 73.8077 },
  { name: "Baner", city: "Pune", state: "Maharashtra", lat: 18.559, lng: 73.7868 },
  { name: "Viman Nagar", city: "Pune", state: "Maharashtra", lat: 18.5679, lng: 73.9143 },
  { name: "Wakad", city: "Pune", state: "Maharashtra", lat: 18.5987, lng: 73.7688 },
  { name: "Pimpri-Chinchwad", city: "Pimpri-Chinchwad", state: "Maharashtra", lat: 18.6298, lng: 73.7997 },
  { name: "Nagpur", city: "Nagpur", state: "Maharashtra", lat: 21.1458, lng: 79.0882 },
  { name: "Nashik", city: "Nashik", state: "Maharashtra", lat: 19.9975, lng: 73.7898 },
  { name: "Chhatrapati Sambhajinagar", city: "Aurangabad", state: "Maharashtra", lat: 19.8762, lng: 75.3433 },
  { name: "Solapur", city: "Solapur", state: "Maharashtra", lat: 17.6599, lng: 75.9064 },
  { name: "Kolhapur", city: "Kolhapur", state: "Maharashtra", lat: 16.705, lng: 74.2433 },
  { name: "Amravati", city: "Amravati", state: "Maharashtra", lat: 20.9374, lng: 77.7796 },
  { name: "Sangli", city: "Sangli", state: "Maharashtra", lat: 16.8524, lng: 74.5815 },
  { name: "Jalgaon", city: "Jalgaon", state: "Maharashtra", lat: 21.0077, lng: 75.5626 },
  { name: "Akola", city: "Akola", state: "Maharashtra", lat: 20.7002, lng: 77.0082 },
  { name: "Latur", city: "Latur", state: "Maharashtra", lat: 18.4088, lng: 76.5604 },
  { name: "Dhule", city: "Dhule", state: "Maharashtra", lat: 20.9042, lng: 74.7749 },
  { name: "Ahilyanagar", city: "Ahmednagar", state: "Maharashtra", lat: 19.0948, lng: 74.748 },
  { name: "Chandrapur", city: "Chandrapur", state: "Maharashtra", lat: 19.9615, lng: 79.2961 },
  { name: "Nanded", city: "Nanded", state: "Maharashtra", lat: 19.1383, lng: 77.321 },
  { name: "Parbhani", city: "Parbhani", state: "Maharashtra", lat: 19.2608, lng: 76.7748 },
  { name: "Jalna", city: "Jalna", state: "Maharashtra", lat: 19.8347, lng: 75.8816 },
  { name: "Satara", city: "Satara", state: "Maharashtra", lat: 17.6805, lng: 74.0183 },
  { name: "Beed", city: "Beed", state: "Maharashtra", lat: 18.9891, lng: 75.7601 },
  { name: "Yavatmal", city: "Yavatmal", state: "Maharashtra", lat: 20.3899, lng: 78.1307 },
  { name: "Wardha", city: "Wardha", state: "Maharashtra", lat: 20.7453, lng: 78.6022 },
  { name: "Gondia", city: "Gondia", state: "Maharashtra", lat: 21.4624, lng: 80.2209 },
  { name: "Bhandara", city: "Bhandara", state: "Maharashtra", lat: 21.1702, lng: 79.6489 },
  { name: "Ratnagiri", city: "Ratnagiri", state: "Maharashtra", lat: 16.9902, lng: 73.312 },
  { name: "Alibag", city: "Raigad", state: "Maharashtra", lat: 18.6414, lng: 72.8722 },
  { name: "Malegaon", city: "Malegaon", state: "Maharashtra", lat: 20.5579, lng: 74.5089 },
  { name: "Ichalkaranji", city: "Ichalkaranji", state: "Maharashtra", lat: 16.6912, lng: 74.4605 },
  { name: "Baramati", city: "Baramati", state: "Maharashtra", lat: 18.1518, lng: 74.577 },
  { name: "Karad", city: "Karad", state: "Maharashtra", lat: 17.2893, lng: 74.1817 },
  { name: "Dharashiv", city: "Osmanabad", state: "Maharashtra", lat: 18.186, lng: 76.0419 },
  { name: "Nandurbar", city: "Nandurbar", state: "Maharashtra", lat: 21.3709, lng: 74.2409 },
  { name: "Washim", city: "Washim", state: "Maharashtra", lat: 20.111, lng: 77.1334 },
  { name: "Hingoli", city: "Hingoli", state: "Maharashtra", lat: 19.7174, lng: 77.1494 },
  { name: "Buldhana", city: "Buldhana", state: "Maharashtra", lat: 20.5293, lng: 76.1842 },
  { name: "Gadchiroli", city: "Gadchiroli", state: "Maharashtra", lat: 20.1849, lng: 80.003 },
  { name: "Sindhudurg", city: "Sindhudurg", state: "Maharashtra", lat: 16.3492, lng: 73.5594 },

  // Gujarat (All Major & District Cities)
  { name: "Ahmedabad", city: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714 },
  { name: "Satellite", city: "Ahmedabad", state: "Gujarat", lat: 23.0262, lng: 72.5227 },
  { name: "Navrangpura", city: "Ahmedabad", state: "Gujarat", lat: 23.0374, lng: 72.5612 },
  { name: "Prahlad Nagar", city: "Ahmedabad", state: "Gujarat", lat: 23.012, lng: 72.5108 },
  { name: "Bopal", city: "Ahmedabad", state: "Gujarat", lat: 23.0342, lng: 72.4631 },
  { name: "Surat", city: "Surat", state: "Gujarat", lat: 21.1702, lng: 72.8311 },
  { name: "Adajan", city: "Surat", state: "Gujarat", lat: 21.1959, lng: 72.7933 },
  { name: "Vesu", city: "Surat", state: "Gujarat", lat: 21.1418, lng: 72.7709 },
  { name: "Vadodara", city: "Vadodara", state: "Gujarat", lat: 22.3072, lng: 73.1812 },
  { name: "Rajkot", city: "Rajkot", state: "Gujarat", lat: 22.3039, lng: 70.8022 },
  { name: "Bhavnagar", city: "Bhavnagar", state: "Gujarat", lat: 21.7645, lng: 72.1519 },
  { name: "Jamnagar", city: "Jamnagar", state: "Gujarat", lat: 22.4707, lng: 70.0577 },
  { name: "Junagadh", city: "Junagadh", state: "Gujarat", lat: 21.5222, lng: 70.4579 },
  { name: "Gandhinagar", city: "Gandhinagar", state: "Gujarat", lat: 23.2156, lng: 72.6369 },
  { name: "Anand", city: "Anand", state: "Gujarat", lat: 22.5645, lng: 72.9289 },
  { name: "Nadiad", city: "Nadiad", state: "Gujarat", lat: 22.6916, lng: 72.8634 },
  { name: "Navsari", city: "Navsari", state: "Gujarat", lat: 20.9467, lng: 72.952 },
  { name: "Valsad", city: "Valsad", state: "Gujarat", lat: 20.5992, lng: 72.9342 },
  { name: "Vapi", city: "Vapi", state: "Gujarat", lat: 20.3893, lng: 72.9106 },
  { name: "Bharuch", city: "Bharuch", state: "Gujarat", lat: 21.7051, lng: 72.9959 },
  { name: "Ankleshwar", city: "Ankleshwar", state: "Gujarat", lat: 21.6264, lng: 73.0152 },
  { name: "Mehsana", city: "Mehsana", state: "Gujarat", lat: 23.588, lng: 72.3693 },
  { name: "Morbi", city: "Morbi", state: "Gujarat", lat: 22.8173, lng: 70.8377 },
  { name: "Surendranagar", city: "Surendranagar", state: "Gujarat", lat: 22.7284, lng: 71.637 },
  { name: "Gandhidham", city: "Gandhidham", state: "Gujarat", lat: 23.0753, lng: 70.1337 },
  { name: "Bhuj", city: "Bhuj", state: "Gujarat", lat: 23.242, lng: 69.6669 },
  { name: "Porbandar", city: "Porbandar", state: "Gujarat", lat: 21.6417, lng: 69.6293 },
  { name: "Veraval", city: "Gir Somnath", state: "Gujarat", lat: 20.9101, lng: 70.3653 },
  { name: "Godhra", city: "Panchmahal", state: "Gujarat", lat: 22.7788, lng: 73.6143 },
  { name: "Dahod", city: "Dahod", state: "Gujarat", lat: 22.8374, lng: 74.253 },
  { name: "Palanpur", city: "Banaskantha", state: "Gujarat", lat: 24.1724, lng: 72.4346 },
  { name: "Patan", city: "Patan", state: "Gujarat", lat: 23.8493, lng: 72.1266 },
  { name: "Himmatnagar", city: "Sabarkantha", state: "Gujarat", lat: 23.5969, lng: 72.963 },
  { name: "Modasa", city: "Aravalli", state: "Gujarat", lat: 23.4643, lng: 73.2988 },
  { name: "Botad", city: "Botad", state: "Gujarat", lat: 22.1728, lng: 71.6636 },
  { name: "Amreli", city: "Amreli", state: "Gujarat", lat: 21.6032, lng: 71.2221 },
  { name: "Dwarka", city: "Devbhumi Dwarka", state: "Gujarat", lat: 22.2442, lng: 68.9685 },
  { name: "Vyara", city: "Tapi", state: "Gujarat", lat: 21.1118, lng: 73.3941 },
  { name: "Chhota Udaipur", city: "Chhota Udaipur", state: "Gujarat", lat: 22.3046, lng: 74.0146 },
  { name: "Rajpipla", city: "Narmada", state: "Gujarat", lat: 21.8698, lng: 73.5046 },

  // Jharkhand (All 24 Districts & Major Industrial Cities)
  { name: "Ranchi", city: "Ranchi", state: "Jharkhand", lat: 23.3441, lng: 85.3096 },
  { name: "Lalpur", city: "Ranchi", state: "Jharkhand", lat: 23.3728, lng: 85.3358 },
  { name: "Doranda", city: "Ranchi", state: "Jharkhand", lat: 23.3321, lng: 85.3189 },
  { name: "Jamshedpur", city: "East Singhbhum", state: "Jharkhand", lat: 22.8046, lng: 86.2029 },
  { name: "Bistupur", city: "Jamshedpur", state: "Jharkhand", lat: 22.7925, lng: 86.1842 },
  { name: "Dhanbad", city: "Dhanbad", state: "Jharkhand", lat: 23.7957, lng: 86.4304 },
  { name: "Bokaro Steel City", city: "Bokaro", state: "Jharkhand", lat: 23.6693, lng: 86.1511 },
  { name: "Deoghar", city: "Deoghar", state: "Jharkhand", lat: 24.4852, lng: 86.6948 },
  { name: "Hazaribagh", city: "Hazaribagh", state: "Jharkhand", lat: 23.9925, lng: 85.3637 },
  { name: "Giridih", city: "Giridih", state: "Jharkhand", lat: 24.1914, lng: 86.3009 },
  { name: "Ramgarh", city: "Ramgarh", state: "Jharkhand", lat: 23.6332, lng: 85.5149 },
  { name: "Phusro", city: "Bokaro", state: "Jharkhand", lat: 23.7654, lng: 85.9927 },
  { name: "Medininagar", city: "Palamu", state: "Jharkhand", lat: 24.0369, lng: 84.0725 },
  { name: "Chaibasa", city: "West Singhbhum", state: "Jharkhand", lat: 22.5513, lng: 85.8058 },
  { name: "Dumka", city: "Dumka", state: "Jharkhand", lat: 24.2685, lng: 87.2486 },
  { name: "Adityapur", city: "Seraikela Kharsawan", state: "Jharkhand", lat: 22.7854, lng: 86.1558 },
  { name: "Seraikela", city: "Seraikela Kharsawan", state: "Jharkhand", lat: 22.7031, lng: 85.9293 },
  { name: "Chakradharpur", city: "West Singhbhum", state: "Jharkhand", lat: 22.6951, lng: 85.6317 },
  { name: "Sahibganj", city: "Sahibganj", state: "Jharkhand", lat: 25.2425, lng: 87.6484 },
  { name: "Pakur", city: "Pakur", state: "Jharkhand", lat: 24.6336, lng: 87.8492 },
  { name: "Godda", city: "Godda", state: "Jharkhand", lat: 24.8286, lng: 87.2131 },
  { name: "Jamtara", city: "Jamtara", state: "Jharkhand", lat: 23.9628, lng: 86.8017 },
  { name: "Koderma", city: "Koderma", state: "Jharkhand", lat: 24.4676, lng: 85.5934 },
  { name: "Chatra", city: "Chatra", state: "Jharkhand", lat: 24.2064, lng: 84.8726 },
  { name: "Garhwa", city: "Garhwa", state: "Jharkhand", lat: 24.1542, lng: 83.8006 },
  { name: "Latehar", city: "Latehar", state: "Jharkhand", lat: 23.744, lng: 84.5021 },
  { name: "Lohardaga", city: "Lohardaga", state: "Jharkhand", lat: 23.4337, lng: 84.6821 },
  { name: "Gumla", city: "Gumla", state: "Jharkhand", lat: 23.0442, lng: 84.541 },
  { name: "Simdega", city: "Simdega", state: "Jharkhand", lat: 22.6152, lng: 84.5015 },
  { name: "Khunti", city: "Khunti", state: "Jharkhand", lat: 23.0715, lng: 85.2784 },
  { name: "Madhupur", city: "Deoghar", state: "Jharkhand", lat: 24.2646, lng: 86.6476 },

  // Karnataka (Preserving seeded Bengaluru localities)
  { name: "Koramangala", city: "Bengaluru", state: "Karnataka", lat: 12.9352, lng: 77.6245 },
  { name: "Indiranagar", city: "Bengaluru", state: "Karnataka", lat: 12.9784, lng: 77.6408 },
  { name: "HSR Layout", city: "Bengaluru", state: "Karnataka", lat: 12.9116, lng: 77.6389 },
  { name: "Jayanagar", city: "Bengaluru", state: "Karnataka", lat: 12.9308, lng: 77.5838 },
  { name: "Whitefield", city: "Bengaluru", state: "Karnataka", lat: 12.9698, lng: 77.75 },
  { name: "Electronic City", city: "Bengaluru", state: "Karnataka", lat: 12.8452, lng: 77.6602 },
  { name: "Mysuru", city: "Mysuru", state: "Karnataka", lat: 12.2958, lng: 76.6394 },
  { name: "Mangaluru", city: "Mangaluru", state: "Karnataka", lat: 12.9141, lng: 74.856 },
  { name: "Hubballi-Dharwad", city: "Hubballi", state: "Karnataka", lat: 15.3647, lng: 75.124 },
  { name: "Belagavi", city: "Belagavi", state: "Karnataka", lat: 15.8497, lng: 74.4977 },
  { name: "Kalaburagi", city: "Kalaburagi", state: "Karnataka", lat: 17.3297, lng: 76.8343 },
  { name: "Shivamogga", city: "Shivamogga", state: "Karnataka", lat: 13.9299, lng: 75.5681 },
  { name: "Udupi", city: "Udupi", state: "Karnataka", lat: 13.3409, lng: 74.7421 },

  // Delhi NCR
  { name: "South Extension", city: "New Delhi", state: "Delhi", lat: 28.5672, lng: 77.2233 },
  { name: "Dwarka", city: "New Delhi", state: "Delhi", lat: 28.5921, lng: 77.046 },
  { name: "Rohini", city: "New Delhi", state: "Delhi", lat: 28.7495, lng: 77.0565 },
  { name: "Connaught Place", city: "New Delhi", state: "Delhi", lat: 28.6315, lng: 77.2167 },
  { name: "Lajpat Nagar", city: "New Delhi", state: "Delhi", lat: 28.5677, lng: 77.2433 },
  { name: "Noida", city: "Noida", state: "Uttar Pradesh", lat: 28.5355, lng: 77.391 },
  { name: "Greater Noida", city: "Greater Noida", state: "Uttar Pradesh", lat: 28.4744, lng: 77.504 },
  { name: "Ghaziabad", city: "Ghaziabad", state: "Uttar Pradesh", lat: 28.6692, lng: 77.4538 },
  { name: "Gurugram", city: "Gurugram", state: "Haryana", lat: 28.4595, lng: 77.0266 },
  { name: "Faridabad", city: "Faridabad", state: "Haryana", lat: 28.4089, lng: 77.3178 },

  // Uttar Pradesh
  { name: "Lucknow", city: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462 },
  { name: "Kanpur", city: "Kanpur", state: "Uttar Pradesh", lat: 26.4499, lng: 80.3319 },
  { name: "Varanasi", city: "Varanasi", state: "Uttar Pradesh", lat: 25.3176, lng: 82.9739 },
  { name: "Agra", city: "Agra", state: "Uttar Pradesh", lat: 27.1767, lng: 78.0081 },
  { name: "Prayagraj", city: "Prayagraj", state: "Uttar Pradesh", lat: 25.4358, lng: 81.8463 },
  { name: "Meerut", city: "Meerut", state: "Uttar Pradesh", lat: 28.9845, lng: 77.7064 },
  { name: "Gorakhpur", city: "Gorakhpur", state: "Uttar Pradesh", lat: 26.7606, lng: 83.3732 },
  { name: "Bareilly", city: "Bareilly", state: "Uttar Pradesh", lat: 28.367, lng: 79.4304 },
  { name: "Aligarh", city: "Aligarh", state: "Uttar Pradesh", lat: 27.8974, lng: 78.088 },
  { name: "Moradabad", city: "Moradabad", state: "Uttar Pradesh", lat: 28.8386, lng: 78.7733 },
  { name: "Jhansi", city: "Jhansi", state: "Uttar Pradesh", lat: 25.4484, lng: 78.5685 },
  { name: "Ayodhya", city: "Ayodhya", state: "Uttar Pradesh", lat: 26.7922, lng: 82.1998 },

  // Rajasthan
  { name: "Jaipur", city: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873 },
  { name: "Malviya Nagar", city: "Jaipur", state: "Rajasthan", lat: 26.8549, lng: 75.8243 },
  { name: "Vaishali Nagar", city: "Jaipur", state: "Rajasthan", lat: 26.9075, lng: 75.7396 },
  { name: "Jodhpur", city: "Jodhpur", state: "Rajasthan", lat: 26.2389, lng: 73.0243 },
  { name: "Udaipur", city: "Udaipur", state: "Rajasthan", lat: 24.5854, lng: 73.7125 },
  { name: "Kota", city: "Kota", state: "Rajasthan", lat: 25.2138, lng: 75.8648 },
  { name: "Ajmer", city: "Ajmer", state: "Rajasthan", lat: 26.4499, lng: 74.6399 },
  { name: "Bikaner", city: "Bikaner", state: "Rajasthan", lat: 28.0229, lng: 73.3119 },
  { name: "Alwar", city: "Alwar", state: "Rajasthan", lat: 27.553, lng: 76.6346 },

  // Madhya Pradesh & Chhattisgarh
  { name: "Indore", city: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577 },
  { name: "Bhopal", city: "Bhopal", state: "Madhya Pradesh", lat: 23.2599, lng: 77.4126 },
  { name: "Jabalpur", city: "Jabalpur", state: "Madhya Pradesh", lat: 23.1815, lng: 79.9864 },
  { name: "Gwalior", city: "Gwalior", state: "Madhya Pradesh", lat: 26.2183, lng: 78.1828 },
  { name: "Ujjain", city: "Ujjain", state: "Madhya Pradesh", lat: 23.1765, lng: 75.7885 },
  { name: "Raipur", city: "Raipur", state: "Chhattisgarh", lat: 21.2514, lng: 81.6296 },
  { name: "Bhilai", city: "Bhilai", state: "Chhattisgarh", lat: 21.1938, lng: 81.3509 },
  { name: "Bilaspur", city: "Bilaspur", state: "Chhattisgarh", lat: 22.0797, lng: 82.1409 },

  // Bihar, West Bengal & Odisha
  { name: "Patna", city: "Patna", state: "Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "Gaya", city: "Gaya", state: "Bihar", lat: 24.7914, lng: 85.0002 },
  { name: "Muzaffarpur", city: "Muzaffarpur", state: "Bihar", lat: 26.1209, lng: 85.3647 },
  { name: "Bhagalpur", city: "Bhagalpur", state: "Bihar", lat: 25.2425, lng: 86.9842 },
  { name: "Darbhanga", city: "Darbhanga", state: "Bihar", lat: 26.1542, lng: 85.8918 },
  { name: "Kolkata", city: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { name: "Salt Lake", city: "Kolkata", state: "West Bengal", lat: 22.5867, lng: 88.4171 },
  { name: "New Town", city: "Kolkata", state: "West Bengal", lat: 22.5958, lng: 88.4799 },
  { name: "Howrah", city: "Howrah", state: "West Bengal", lat: 22.5958, lng: 88.2636 },
  { name: "Siliguri", city: "Siliguri", state: "West Bengal", lat: 26.7271, lng: 88.3953 },
  { name: "Durgapur", city: "Durgapur", state: "West Bengal", lat: 23.5204, lng: 87.3119 },
  { name: "Asansol", city: "Asansol", state: "West Bengal", lat: 23.6739, lng: 86.9524 },
  { name: "Bhubaneswar", city: "Bhubaneswar", state: "Odisha", lat: 20.2961, lng: 85.8245 },
  { name: "Cuttack", city: "Cuttack", state: "Odisha", lat: 20.4625, lng: 85.883 },
  { name: "Rourkela", city: "Rourkela", state: "Odisha", lat: 22.2604, lng: 84.8536 },
  { name: "Puri", city: "Puri", state: "Odisha", lat: 19.8135, lng: 85.8312 },

  // Telangana & Andhra Pradesh
  { name: "Hyderabad", city: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.4867 },
  { name: "Madhapur", city: "Hyderabad", state: "Telangana", lat: 17.4486, lng: 78.3908 },
  { name: "Gachibowli", city: "Hyderabad", state: "Telangana", lat: 17.4401, lng: 78.3489 },
  { name: "Banjara Hills", city: "Hyderabad", state: "Telangana", lat: 17.4156, lng: 78.4347 },
  { name: "Warangal", city: "Warangal", state: "Telangana", lat: 17.9689, lng: 79.5941 },
  { name: "Visakhapatnam", city: "Visakhapatnam", state: "Andhra Pradesh", lat: 17.6868, lng: 83.2185 },
  { name: "Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5062, lng: 80.648 },
  { name: "Guntur", city: "Guntur", state: "Andhra Pradesh", lat: 16.3067, lng: 80.4365 },
  { name: "Tirupati", city: "Tirupati", state: "Andhra Pradesh", lat: 13.6288, lng: 79.4192 },

  // Tamil Nadu & Kerala
  { name: "Chennai", city: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { name: "Adyar", city: "Chennai", state: "Tamil Nadu", lat: 13.0012, lng: 80.2565 },
  { name: "Anna Nagar", city: "Chennai", state: "Tamil Nadu", lat: 13.085, lng: 80.2101 },
  { name: "Velachery", city: "Chennai", state: "Tamil Nadu", lat: 12.9815, lng: 80.218 },
  { name: "Coimbatore", city: "Coimbatore", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558 },
  { name: "Madurai", city: "Madurai", state: "Tamil Nadu", lat: 9.9252, lng: 78.1198 },
  { name: "Tiruchirappalli", city: "Tiruchirappalli", state: "Tamil Nadu", lat: 10.7905, lng: 78.7047 },
  { name: "Salem", city: "Salem", state: "Tamil Nadu", lat: 11.6643, lng: 78.146 },
  { name: "Kochi", city: "Kochi", state: "Kerala", lat: 9.9312, lng: 76.2673 },
  { name: "Thiruvananthapuram", city: "Thiruvananthapuram", state: "Kerala", lat: 8.5241, lng: 76.9366 },
  { name: "Kozhikode", city: "Kozhikode", state: "Kerala", lat: 11.2588, lng: 75.7804 },
  { name: "Thrissur", city: "Thrissur", state: "Kerala", lat: 10.5276, lng: 76.2144 },

  // Punjab, Haryana, Himachal, Uttarakhand, J&K, Goa
  { name: "Chandigarh", city: "Chandigarh", state: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  { name: "Ludhiana", city: "Ludhiana", state: "Punjab", lat: 30.901, lng: 75.8573 },
  { name: "Amritsar", city: "Amritsar", state: "Punjab", lat: 31.634, lng: 74.8723 },
  { name: "Jalandhar", city: "Jalandhar", state: "Punjab", lat: 31.326, lng: 75.5762 },
  { name: "Patiala", city: "Patiala", state: "Punjab", lat: 30.3398, lng: 76.3869 },
  { name: "Mohali", city: "Mohali", state: "Punjab", lat: 30.7046, lng: 76.7179 },
  { name: "Panipat", city: "Panipat", state: "Haryana", lat: 29.3909, lng: 76.9635 },
  { name: "Karnal", city: "Karnal", state: "Haryana", lat: 29.6857, lng: 76.9905 },
  { name: "Dehradun", city: "Dehradun", state: "Uttarakhand", lat: 30.3165, lng: 78.0322 },
  { name: "Haridwar", city: "Haridwar", state: "Uttarakhand", lat: 29.9457, lng: 78.1642 },
  { name: "Haldwani", city: "Haldwani", state: "Uttarakhand", lat: 29.2183, lng: 79.513 },
  { name: "Shimla", city: "Shimla", state: "Himachal Pradesh", lat: 31.1048, lng: 77.1734 },
  { name: "Dharamshala", city: "Dharamshala", state: "Himachal Pradesh", lat: 32.219, lng: 76.3234 },
  { name: "Srinagar", city: "Srinagar", state: "Jammu & Kashmir", lat: 34.0837, lng: 74.7973 },
  { name: "Jammu", city: "Jammu", state: "Jammu & Kashmir", lat: 32.7266, lng: 74.857 },
  { name: "Leh", city: "Leh", state: "Ladakh", lat: 34.1526, lng: 77.5771 },
  { name: "Panaji", city: "Panaji", state: "Goa", lat: 15.4909, lng: 73.8278 },
  { name: "Margao", city: "Margao", state: "Goa", lat: 15.2832, lng: 73.9862 },

  // Northeast India & Union Territories
  { name: "Guwahati", city: "Guwahati", state: "Assam", lat: 26.1445, lng: 91.7362 },
  { name: "Dibrugarh", city: "Dibrugarh", state: "Assam", lat: 27.4728, lng: 94.912 },
  { name: "Silchar", city: "Silchar", state: "Assam", lat: 24.8333, lng: 92.7789 },
  { name: "Shillong", city: "Shillong", state: "Meghalaya", lat: 25.5788, lng: 91.8933 },
  { name: "Imphal", city: "Imphal", state: "Manipur", lat: 24.817, lng: 93.9368 },
  { name: "Agartala", city: "Agartala", state: "Tripura", lat: 23.8315, lng: 91.2868 },
  { name: "Aizawl", city: "Aizawl", state: "Mizoram", lat: 23.7271, lng: 92.7176 },
  { name: "Kohima", city: "Kohima", state: "Nagaland", lat: 25.6751, lng: 94.1086 },
  { name: "Dimapur", city: "Dimapur", state: "Nagaland", lat: 25.9091, lng: 93.7266 },
  { name: "Itanagar", city: "Itanagar", state: "Arunachal Pradesh", lat: 27.0844, lng: 93.6053 },
  { name: "Gangtok", city: "Gangtok", state: "Sikkim", lat: 27.3389, lng: 88.6065 },
  { name: "Puducherry", city: "Puducherry", state: "Puducherry", lat: 11.9416, lng: 79.8083 },
  { name: "Daman", city: "Daman", state: "Dadra & Nagar Haveli and Daman & Diu", lat: 20.3974, lng: 72.8328 },
  { name: "Silvassa", city: "Silvassa", state: "Dadra & Nagar Haveli and Daman & Diu", lat: 20.2763, lng: 73.0083 },
  { name: "Port Blair", city: "Sri Vijaya Puram", state: "Andaman & Nicobar Islands", lat: 11.6234, lng: 92.7265 },
  { name: "Kavaratti", city: "Kavaratti", state: "Lakshadweep", lat: 10.5593, lng: 72.6358 },
];

export const INDIAN_STATES = Array.from(
  new Set(LOCALITIES.map((l) => l.state))
);

export function groupLocalitiesByCity(items: LocalityItem[] = LOCALITIES) {
  const map = new Map<string, LocalityItem[]>();
  for (const item of items) {
    const group = map.get(item.state) ?? [];
    group.push(item);
    map.set(item.state, group);
  }
  return Array.from(map.entries()).map(([state, localities]) => ({
    state,
    localities,
  }));
}

export function findLocalityMeta(nameOrCity?: string | null): LocalityItem | undefined {
  if (!nameOrCity) return undefined;
  const q = nameOrCity.trim().toLowerCase();
  return (
    LOCALITIES.find((l) => l.name.toLowerCase() === q) ??
    LOCALITIES.find((l) => l.city.toLowerCase() === q)
  );
}

export function isSameAreaOrCity(areaA?: string | null, areaB?: string | null): boolean {
  if (!areaA || !areaB) return false;
  const a = areaA.trim().toLowerCase();
  const b = areaB.trim().toLowerCase();
  if (a === b) return true;
  const metaA = findLocalityMeta(a);
  const metaB = findLocalityMeta(b);
  if (metaA && metaB) {
    if (metaA.city.toLowerCase() === metaB.city.toLowerCase()) return true;
    const dist = computeDistanceKm(metaA.lat, metaA.lng, metaB.lat, metaB.lng);
    if (dist !== null && dist <= 35) return true;
  }
  return false;
}

export const ACTIVE_SERVICES: ServiceCategoryInfo[] = [
  {
    slug: "plumbing",
    name: "Plumbing",
    shortDesc: "Taps, drains, pipe leaks, fittings & water pressure fixes",
    active: true,
    problems: [
      {
        id: "leaking-tap",
        title: "Leaking tap",
        subtitle: "Dripping faucet, worn washer, or loose valve",
      },
      {
        id: "blocked-drain",
        title: "Blocked drain",
        subtitle: "Slow or clogged sink, floor trap, or bathroom drain",
      },
      {
        id: "pipe-leakage",
        title: "Pipe leakage",
        subtitle: "Damp wall, dripping joint, or burst supply line",
      },
      {
        id: "bathroom-fitting",
        title: "Bathroom fitting",
        subtitle: "Showerhead, flush tank, jet spray, or mixer install",
      },
      {
        id: "water-pressure",
        title: "Water pressure issue",
        subtitle: "Low flow in kitchen/bathroom taps or overhead line",
      },
      {
        id: "other-plumbing",
        title: "Other plumbing problem",
        subtitle: "Describe any other plumbing issue in your own words",
        isOther: true,
      },
    ],
  },
  {
    slug: "electrical",
    name: "Electrical",
    shortDesc: "Power outages, fans, switchboards, lighting & wiring",
    active: true,
    problems: [
      {
        id: "power-failure",
        title: "Power failure",
        subtitle: "Tripping MCB, partial outage, or phase disruption",
      },
      {
        id: "fan-repair",
        title: "Fan repair",
        subtitle: "Slow ceiling fan, noisy motor, or regulator fault",
      },
      {
        id: "switchboard-issue",
        title: "Switchboard issue",
        subtitle: "Sparking socket, melted switch, or loose plug point",
      },
      {
        id: "light-installation",
        title: "Light installation",
        subtitle: "LED tube, ceiling fixture, or wall sconce mounting",
      },
      {
        id: "wiring-problem",
        title: "Wiring problem",
        subtitle: "Faulty circuit, earthing check, or concealed wire issue",
      },
      {
        id: "other-electrical",
        title: "Other electrical problem",
        subtitle: "Describe any other electrical issue in your own words",
        isOther: true,
      },
    ],
  },
];

export const COMING_SOON_SERVICES: ServiceCategoryInfo[] = [
  {
    slug: "appliance-repair",
    name: "Appliances",
    shortDesc: "AC, washing machine & fridge care",
    active: false,
    badge: "Coming Soon",
  },
  {
    slug: "carpentry",
    name: "Carpentry",
    shortDesc: "Doors, hinges & furniture repairs",
    active: false,
    badge: "Coming Soon",
  },
  {
    slug: "painting",
    name: "Painting",
    shortDesc: "Interior touch-ups & waterproofing",
    active: false,
    badge: "Coming Soon",
  },
  {
    slug: "cleaning",
    name: "Deep Cleaning",
    shortDesc: "Kitchen & bathroom sanitization",
    active: false,
    badge: "Coming Soon",
  },
];

export const POPULAR_SERVICE_TASKS = [
  {
    id: "pop-tap",
    category: "plumbing" as const,
    problemTitle: "Leaking tap",
    label: "Kitchen & Bath Tap Fix",
    durationHint: "30–45 min",
  },
  {
    id: "pop-drain",
    category: "plumbing" as const,
    problemTitle: "Blocked drain",
    label: "Sink & Drain Unclog",
    durationHint: "45–60 min",
  },
  {
    id: "pop-switch",
    category: "electrical" as const,
    problemTitle: "Switchboard issue",
    label: "Switchboard & Socket Repair",
    durationHint: "30–60 min",
  },
  {
    id: "pop-fan",
    category: "electrical" as const,
    problemTitle: "Fan repair",
    label: "Ceiling Fan & Regulator",
    durationHint: "30–45 min",
  },
];

export const TIME_SLOTS: TimeSlotOption[] = [
  { id: "09-11", label: "9 AM – 11 AM", period: "Morning", startHour: 9 },
  { id: "11-13", label: "11 AM – 1 PM", period: "Morning", startHour: 11 },
  { id: "13-15", label: "1 PM – 3 PM", period: "Afternoon", startHour: 13 },
  { id: "15-17", label: "3 PM – 5 PM", period: "Afternoon", startHour: 15 },
  { id: "17-19", label: "5 PM – 7 PM", period: "Evening", startHour: 17 },
];

export const WORKING_DAYS_LIST = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const REVIEW_TAGS = [
  "Professional behaviour",
  "On-time arrival",
  "Quality of work",
  "Value for money",
] as const;

export const PLUMBING_SKILLS = [
  "Tap & Faucet Repair",
  "Drain Unclogging",
  "Pipe Leak Detection",
  "Bathroom Fittings",
  "Water Pump & Pressure",
  "Overhead Tank Plumbing",
];

export const ELECTRICAL_SKILLS = [
  "MCB & Power Diagnostics",
  "Ceiling & Exhaust Fans",
  "Switchboard & Sockets",
  "LED & Fixture Mounting",
  "Home Rewiring",
  "Inverter & Earthing Check",
];

export function getServiceBySlug(slug: string): ServiceCategoryInfo | undefined {
  return ACTIVE_SERVICES.find((s) => s.slug === slug);
}

export function getTimeSlotById(slotId: string): TimeSlotOption | undefined {
  return TIME_SLOTS.find((t) => t.id === slotId);
}

export function getDayAbbrev(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dt.getDay()] ?? "Mon";
}

export function computeDistanceKm(
  lat1?: number | null,
  lon1?: number | null,
  lat2?: number | null,
  lon2?: number | null
): number | null {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
