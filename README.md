# BBL – Boiler Books Listings

BBL is a **web app for Purdue students** that makes buying and selling textbooks faster, cheaper, and easier.  

Upload your **UniTime schedule screenshot**, and BBL will:  
1. **Extract CRNs** (Course Reference Numbers) using OCR.  
2. **Find your required textbooks** through Purdue’s adoption search ([https://www.purdueu.com/adoption-search](https://www.purdueu.com/adoption-search)).  
3. **Connect you to other students** who are buying and selling those books in a **campus-only marketplace**.  

---

##Features

- **OCR Schedule Upload**  
  Upload a screenshot of your UniTime class schedule → the app automatically detects CRNs.  

- **Auto Textbook Lookup**  
  Each CRN is mapped to required textbooks using Purdue’s official adoption search.  

- **Peer-to-Peer Marketplace**  
  Students can create listings for their used textbooks, browse available offers, and connect directly with buyers and sellers.  

- **Campus-Focused**  
  Purdue-only login (via `.edu` email), making it safe, relevant, and tailored to the community.  

- **Sustainable**  
  Encourages reuse of textbooks, saving students money while reducing waste.  

---

##Technologies Used

This application is built using a **modern web development stack**:

- **TypeScript** – Strongly typed language that makes the code more robust.  
- **React** – Library for building interactive user interfaces.  
- **Next.js** – Framework that powers routing, server-side rendering, and backend actions.  
- **Tailwind CSS** – Utility-first CSS framework for rapid styling and responsive design.  
- **Genkit (Google)** – Handles generative AI tasks like OCR and image analysis of schedules.  
- **Firebase** – Used for authentication, database storage of listings, and hosting the app.  
- **HTML (via JSX)** – Page structure inside React components.  
- **JSON & YAML** – Configuration and sample dataset formats.  

---

##How It Works

1. **Upload a screenshot of your schedule**  
   - The app reads your image using OCR (Optical Character Recognition).  
   - All CRNs (course codes) are extracted automatically.  

2. **Get your required textbooks**  
   - Each CRN is linked to textbooks listed in Purdue’s adoption portal.  
   - The app displays a complete list of your required books.  

3. **Buy or sell textbooks**  
   - Students can browse listings, post books for sale, and connect with others to complete the exchange.  

---

##Future Improvements

-  Price comparison between bookstore prices and student listings.  
-  Ratings and reputation scores for trusted sellers.  
-  Notifications when a book you need becomes available.  
-  Group buy/sell functionality for multiple students at once.  
-  Mobile app support (iOS + Android).  

---

## Contributing

BBL was built for **Hello World Hackathon 2025 @ Purdue**.  
Contributions and new feature ideas are welcome!  

---
