Jai Anjaneya Hollow Block – Business Website


[![HTML5](https://img.shields.io/badge/HTML5-Structure-orange)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Styling-blue)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Functionality-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Firebase](https://img.shields.io/badge/Firebase-Backend-orange)](https://firebase.google.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Media%20Management-blue)](https://cloudinary.com/)

 1. Project Overview

**Jai Anjaneya Hollow Block** is a responsive business website developed for a construction material manufacturing and wholesale business.

The platform provides customers with an easy way to explore construction products, view manufacturing designs, browse images and 3D models, and contact the business.

It also provides a separate owner administration dashboard to manage website content.

 Project Objectives

- Establish an online presence for a construction materials manufacturer.
- Display products and manufacturing designs digitally.
- Provide customers with easy product discovery and enquiries.
- Allow the owner to manage website content through an admin dashboard.
- Integrate cloud-based database and media management.

 2. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | UI design and responsive layouts |
| JavaScript | Dynamic functionality |
| Firebase Authentication | Owner authentication |
| Firebase Cloud Firestore | Database and content storage |
| Firebase Web SDK 10.12.2 | Firebase integration |
| Cloudinary | Image and media hosting |
| WhatsApp Integration | Customer enquiries |
| Git & GitHub | Version control and project hosting |

 3. Main Features

Customer Website

- Responsive home page.
- Company introduction and business information.
- Construction product categories.
- Product search and category filtering.
- Product details and enquiry options.
- Precast compound wall designs.
- Paver block design gallery.
- Customer image and video gallery.
- Moments section.
- 3D product model showcase.
- Customer experience and testimonials.
- WhatsApp contact integration.

 Owner Admin Dashboard

- Owner login authentication.
- Product management.
- Compound wall design management.
- Paver design management.
- Gallery and video management.
- Moments management.
- 3D model management.
- Customer feedback management.
- Content publishing control.

 4. System Architecture

The application contains two major interfaces:

1. **Customer Interface:** Allows visitors to view published business information, products, designs and media.
2. **Admin Interface:** Allows the authorized owner to manage website content.

### System Architecture Flowchart

```mermaid
flowchart TD
    A[Website Application] --> B[Customer Interface]
    A --> C[Owner Admin Dashboard]

    B --> D[Product Display]
    B --> E[Design Gallery]
    B --> F[3D Models]
    B --> G[WhatsApp Enquiry]

    D --> H[Firebase Firestore]
    E --> H
    F --> H

    C --> I[Firebase Authentication]
    I --> J[Owner Access]
    J --> K[Content Management]

    K --> L[Products]
    K --> M[Compound Designs]
    K --> N[Paver Designs]
    K --> O[Gallery and Moments]
    K --> P[3D Models]
    K --> Q[Customer Feedback]

    L --> H
    M --> H
    N --> H
    O --> H
    P --> H
    Q --> H

    H --> R[Published Content]
    R --> B
```

 5. Content Management Pipeline

The website uses Cloudinary for media hosting and Firebase Firestore for storing content information.

### Data Flow

```mermaid
flowchart TD
    A[Owner Login] --> B[Admin Dashboard]
    B --> C[Select Content]
    C --> D[Upload Image or Media]
    D --> E[Cloudinary Storage]
    E --> F[Generate Media URL]
    F --> G[Save Content Details]
    G --> H[Firebase Firestore]
    H --> I{Published?}
    I -->|Yes| J[Customer Website]
    I -->|No| K[Not Displayed Publicly]
    J --> L[Customers View Content]
```

 Pipeline Explanation

1. Owner logs into the admin dashboard.
2. Owner creates or updates website content.
3. Images and media are uploaded to Cloudinary.
4. Cloudinary provides the media URL.
5. Content information and media URLs are stored in Firebase Firestore.
6. The customer website retrieves published content.
7. Customers can view available products, designs and media.

 6. Database and Backend

### Firebase Authentication
Used to authenticate the authorized website owner.

### Firebase Cloud Firestore
Used to store and retrieve website content.

Collections used in the project include:

- `wallDesigns`
- `compoundDesigns`
- `paverDesigns`
- `gallery`
- `videos`
- `moments`
- `threeDModels`
- `customerTestimonials`
 Cloudinary
Used to host website images and media files, reducing the need to store media files directly in the database.

 7. Security and Access Control

- Firebase Authentication handles owner login.
- Firestore security rules control database access.
- Public content is filtered by its published status.
- Administrative operations should be restricted to the authorized owner.
- Private credentials and secret keys must not be committed to GitHub.

8. Project Structure

```textjai-anjaneya-hollow-block-website/
│
├── jai/                              # Main website project
│   │
│   ├── jai.html                      # Customer website homepage
│   ├── jai.css                       # Main website styling
│   ├── jai.js                        # Main JavaScript functionality
│   │
│   ├── customer-products.js          # Customer product display
│   ├── customer-paver-designs.js     # Paver design gallery
│   ├── customer-gallery.js           # Customer image/video gallery
│   ├── customer-moments.js           # Moments section
│   ├── customer-3d-models.js          # 3D model display
│   ├── customer-experience.js        # Customer testimonials
│   ├── firebase-login.js             # Admin authentication
│   │
│   ├── admin-dashboard.html          # Owner admin dashboard
│   ├── admin-dashboard.css           # Admin dashboard styling
│   ├── admin-dashboard-auth.js       # Admin authentication logic
│   ├── admin-dashboard-3d.js         # Admin 3D management
│   │
│   ├── compound-designs.html         # Compound wall management
│   ├── compound-designs.css
│   ├── compound-designs.js
│   │
│   ├── paver-designs.html             # Paver design management
│   ├── paver-designs.css
│   ├── paver-designs.js
│   │
│   ├── gallery-management.html       # Gallery management
│   ├── customer-feedback-management.html
│   ├── 3d-management.html             # 3D model management
│   │
│   └── ...                           # Other project files
│
├── screenshots/                      # Website screenshots
│   ├── home.png
│   ├── products.png
│   ├── manufacturing.png
│   ├── gallery.png
│   ├── 3d-models.png
│   └── admin-dashboard.png
│
├── README.md                         # Project documentation
│
└── .gitattributes                    # Git configuration
```

*Note: The structure above is a simplified representation. Include the actual files and folders from your project.*

 9. Website Screenshots

Screenshots can be added here to demonstrate the project.

| Section | Screenshot |
|---|---|
| Home Page | `screenshots/home.png` |
| Products | `screenshots/products.png` |
| Manufacturing Section | `screenshots/manufacturing.png` |
| Gallery | `screenshots/gallery.png` |
| 3D Models | `screenshots/3d-models.png` |
| Admin Dashboard | `screenshots/admin-dashboard.png` |

To display a screenshot in GitHub Markdown:

```markdown
![Website Home Page](screenshots/home.png)
```

10. Future Enhancements

- Advanced 3D product visualization.
- Interactive compound wall customization.
- Online quotation generation.
- Improved customer enquiry management.
- Sales and business analytics dashboard.
- Enhanced customer interaction features.

11. Project Highlights

This project demonstrates practical experience in:

- Frontend Web Development.
- Responsive UI/UX Design.
- JavaScript DOM Manipulation.
- Firebase Authentication.
- Cloud Firestore Database Integration.
- Cloud Media Management.
- Admin Dashboard Development.
- Real-world Business Application Development.

12. Developer

**Project:** Jai Anjaneya Hollow Block Website

**Project Type:** Real-World Business Website

**Domain:** Construction Materials Manufacturing

**Development Focus:** Full-Stack Web Application Development

---

 If you find this project interesting, feel free to explore the repository and its features.

**Built to bring traditional construction material businesses into the digital world.**

