const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = '☰';
    });
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const enquiryForm = document.querySelector('#enquiry-form');
const phoneInput = document.querySelector('#customer-phone');

if (enquiryForm && phoneInput) {
    const formStatus = document.querySelector('#form-status');

    enquiryForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const phonePlugin = window.omkarPhonePlugin;

        if (!phonePlugin) {
            formStatus.textContent =
                'Phone validation is unavailable. Please refresh the page.';
            return;
        }

        try {
            await phonePlugin.promise;

            if (!phonePlugin.isValidNumber()) {
                phoneInput.setCustomValidity(
                    'Please enter a valid phone number for the selected country.'
                );
                phoneInput.reportValidity();
                return;
            }

            phoneInput.setCustomValidity('');
            phoneInput.value = phonePlugin.getNumber();

            formStatus.textContent = 'Submitting your enquiry...';

            // Map HTML form fields to backend DTO properties
            const enquiryData = {
                name: enquiryForm.elements['name'].value.trim(),
                phone: phonePlugin.getNumber(),
                email: enquiryForm.elements['email'].value.trim(),
                serviceRequired: enquiryForm.elements['service'].value,
                projectDetails: enquiryForm.elements['message'].value.trim()
            };

            const response = await fetch(
                'http://localhost:5157/api/enquiries',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(enquiryData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || result.message ||
                    'Enquiry submission failed.'
                );
            }

            enquiryForm.reset();
            phonePlugin.setNumber('');

            formStatus.textContent =
                'Thank you! Your enquiry has been submitted successfully.';

        } catch (error) {
            console.error('Enquiry submission error:', error);

            formStatus.textContent =
                'Sorry, your enquiry could not be submitted. Please try again.';
        }
    });

    phoneInput.addEventListener('input', () => {
        phoneInput.setCustomValidity('');
    });

    enquiryForm.addEventListener('input', () => {
        formStatus.textContent = '';
    });

    enquiryForm.addEventListener('change', () => {
        formStatus.textContent = '';
    });
}





const phoneElement = document.querySelector("#customer-phone");

if (phoneElement) {
    const phonePlugin = window.intlTelInput(phoneElement, {
        initialCountry: "in",
        separateDialCode: true,
        nationalMode: true,
        loadUtils: () => import(
            "https://cdn.jsdelivr.net/npm/intl-tel-input@25.3.1/build/js/utils.js"
        )
    });

    window.omkarPhonePlugin = phonePlugin;
}


// ======================================
// CORE CAPABILITIES - POPUP FUNCTIONALITY
// ======================================

const serviceCards = document.querySelectorAll(
    '#services .service-card'
);

const serviceModal = document.getElementById('serviceModal');
const modalClose = document.getElementById('serviceModalClose');
const modalImage = document.getElementById('serviceModalImage');
const modalTitle = document.getElementById('serviceModalTitle');
const modalDescription = document.getElementById('serviceModalDescription');
const modalMaterials = document.getElementById('serviceModalMaterials');
const modalOverview = document.getElementById('serviceModalOverview');  

if (
    serviceModal &&
    modalClose &&
    modalImage &&
    modalTitle &&
    modalDescription &&
    modalMaterials &&
    modalOverview
) {

    let activeCard = null;

    // Open popup with the selected capability details
   
function openServiceModal(card) {

    const image = card.querySelector('.service-image');
    const title = card.querySelector('h3');
    const description = card.querySelector('p');

    if (!image || !title || !description) return;

    activeCard = card;

    // Display image and title
    modalImage.src = image.src;
    modalImage.alt = image.alt;
    modalTitle.textContent = title.textContent;
    modalDescription.textContent = description.textContent;

    // Detailed information for each capability
    const capabilityDetails = {

        "Laser Cutting": {
            materials: [
                "Mild Steel (MS)",
                "Stainless Steel (SS)",
                "Aluminium"
            ],
            overview:
                "Industrial laser cutting services for MS, SS and aluminium materials. We support precision cutting requirements for custom fabrication and industrial manufacturing applications."
        },

      
"Press Braking & Bending": {
    materials: [
        "Mild Steel (MS) sheets",
        "Stainless Steel (SS) sheets",
        "Other sheet metals as per project requirements"
    ],

    specifications: [
        "Durma – 320 Ton, 4 metre length",
        "Havoc – 60 Ton, 1.5 metre length",
        "Omkar – 1 Manual Press Brake",
        "Omkar – 2 Manual Hydraulic Press Brake"
    ],

    overview:
        "OMKAR ENGINEERING AND FABRICATION provides press braking and bending services using industrial and manual press brake machines to meet different sheet metal fabrication requirements."
},


      
"Welding Operations": {
    materials: [
        "Mild Steel (MS)",
        "Aluminium"
    ],
    specifications: [
        "MIG – 250 amps: 12 machines for MS welding",
        "MIG – 500 amps: 4 machines for MS welding",
        "MIG – 500 amps: 1 machine for aluminium welding",
        "TIG welding: 3 machines",
        "Laser welding machine available",
        "Spot welding machine available"
    ],
    overview:
        "OMKAR provides industrial welding services using MIG, TIG, laser and spot welding equipment for metal components and fabrication requirements."
 },

"Fabrication": {
    materials: [
        "Mild Steel (MS)",
        "Stainless Steel (SS)",
        "Stainless Steel 316 (SS 316)",
        "Aluminium"
    ],
    specifications: [
        "Custom metal fabrication based on customer drawings",
        "Fabrication of EV components and structural assemblies",
        "Manufacturing of jigs and fixtures",
        "Special metal fabrication using SS 316 and aluminium"
    ],
    overview:
        "OMKAR ENGINEERING AND FABRICATION provides custom metal fabrication solutions for industrial applications, including MS, SS and aluminium components, EV parts, structural assemblies, jigs and fixtures based on customer drawings."
  },


        "Painting": {
        materials: [
        "Fabricated metal components",
        "Industrial products",
        "Metal surfaces requiring protective finishing"
                  ],
         overview:
        "Special process services arranged through external partner facilities include industrial painting, powder coating, plating, passivation coating and galvanizing. These services support surface finishing and protection requirements for fabricated metal components and industrial products."
         },

        "Sand Blasting": {
    materials: [
        "Fabricated metal surfaces",
        "Metal components requiring surface preparation"
                ],
    overview:
        "Sand blasting services for fabricated metal components and industrial products are provided through our external partner facilities. This process helps prepare metal surfaces for subsequent finishing operations."
        },

     "Rolling": {
    materials: [
        "Mild Steel (MS) sheets",
        "Stainless Steel (SS) sheets",
        "Other sheet metals as per project requirements"
               ],

    specifications: [
        "Current facility: 3 mm manual rolling machine",
        "Future expansion: 12 mm rolling machine planned"
                   ],

    overview:
        "OMKAR ENGINEERING AND FABRICATION provides sheet metal rolling services using a manual rolling machine with a current capacity of up to 3 mm. A 12 mm rolling machine is planned as part of future capacity expansion."
          },


    };

    // Find the matching capability details
    const capability = capabilityDetails[title.textContent.trim()];

    if (capability) {

        modalMaterials.innerHTML = "";

        capability.materials.forEach((material) => {
            const li = document.createElement("li");
            li.textContent = material;
            modalMaterials.appendChild(li);
        });

        // Display technical specifications
      const modalSpecifications = document.getElementById(
      'serviceModalSpecifications'
      );

      modalOverview.textContent = capability.overview;
      if (modalSpecifications && capability.specifications) {
       modalSpecifications.innerHTML = "";

        capability.specifications.forEach((specification) => {
        const li = document.createElement("li");
        li.textContent = specification;
        modalSpecifications.appendChild(li);
        });
        
}


    }       

    serviceModal.classList.add('active');
    serviceModal.setAttribute('aria-hidden', 'false');

    document.body.style.overflow = 'hidden';

    modalClose.focus();
}


    // Close popup
    function closeServiceModal() {

        serviceModal.classList.remove('active');
        serviceModal.setAttribute('aria-hidden', 'true');

        document.body.style.overflow = '';

        if (activeCard) {
            activeCard.focus();
        }
    }

    // Make all five capability cards clickable
    serviceCards.forEach((card) => {

        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-haspopup', 'dialog');

        card.addEventListener('click', () => {
            openServiceModal(card);
        });

        // Keyboard support
        card.addEventListener('keydown', (event) => {

            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openServiceModal(card);
            }

        });

    });

    // Close button
    modalClose.addEventListener('click', closeServiceModal);

    // Close when clicking outside the popup
    serviceModal.addEventListener('click', (event) => {

        if (event.target === serviceModal) {
            closeServiceModal();
        }

    });

    // Close when pressing Escape
    document.addEventListener('keydown', (event) => {

        if (
            event.key === 'Escape' &&
            serviceModal.classList.contains('active')
        ) {
            closeServiceModal();
        }

    });

}


// ======================================
// OPERATIONS DETAILS POPUP
// ======================================

const operationsCards = document.querySelectorAll(
    '#capacity .service-card'
);

const operationsModal = document.getElementById('operationsModal');
const operationsClose = document.getElementById('operationsModalClose');
const operationsImage = document.getElementById('operationsModalImage');
const operationsTitle = document.getElementById('operationsModalTitle');
const operationsDescription = document.getElementById(
    'operationsModalDescription'
);
const operationsMaterials = document.getElementById(
    'operationsModalMaterials'
);
const operationsSpecifications = document.getElementById(
    'operationsModalSpecifications'
);
const operationsOverview = document.getElementById(
    'operationsModalOverview'
);

if (
    operationsModal &&
    operationsClose &&
    operationsImage &&
    operationsTitle &&
    operationsDescription &&
    operationsMaterials &&
    operationsSpecifications &&
    operationsOverview
) {
    let activeOperationCard = null;

    const operationDetails = [
        {
            description:
                "Monthly dispatch capacity for MS, SS and aluminium products.",

            materials: [
                "Mild Steel (MS)",
                "Stainless Steel (SS)",
                "Aluminium"
            ],

            specifications: [
                "Monthly dispatch capacity: 240 tonnes"
            ],

            overview:
                "OMKAR supports industrial manufacturing and fabrication requirements with a monthly dispatch capacity of 240 tonnes."
        },

        {
            description:
                "Custom fabrication and manufacturing of metal components, assemblies, jigs and fixtures.",

            materials: [
                "Mild Steel (MS)",
                "Stainless Steel (SS)",
                "Aluminium",
                "Special metals such as SS 316"
            ],

            specifications: [
                "Manufacturing as per customer drawings",
                "Skeleton and tow/passenger e-vehicle child parts",
                "Jig and fixture manufacturing"
            ],

            overview:
                "Manufacturing of metal components and assemblies based on customer drawings, including special metal applications, e-vehicle components, jigs and fixtures."
        },

        {
            description:
                "Sheet metal bending capabilities for industrial fabrication requirements.",

            materials: [
                "Sheet metal components for industrial fabrication"
            ],

            specifications: [
                "Up to 1.5 metre length – 6 mm thickness",
                "Up to 4 metre length – 16 mm thickness",
                "Not all types of bending are applicable"
            ],

            overview:
                "Bending operations are available within the specified length and thickness capacities, subject to the type of bending required."
        },

        {
            description:
                "Quality management and certification status.",

            materials: [
                "ISO 9001:2015 – Certified",
                "ISO 14001:2015 – Under procurement",
                "ISO 45001:2019 – Under procurement"
            ],

            specifications: [],

            overview:
                "OMKAR holds ISO 9001:2015 certification. ISO 14001:2015 and ISO 45001:2019 certifications are currently under procurement."
        },
       
        {
    description: "Special surface treatment processes for fabricated metal components.",
    materials: [
        "Fabricated metal components",
        "Metal surfaces requiring surface treatment"
    ],
    specifications: [
        "Shot blasting",
        "Sand blasting",
        "Plating / passivation coating",
        "Galvanizing",
        "Industrial painting"
    ],
    overview: "Special surface treatment processes include shot blasting, sand blasting, plating and passivation coating, galvanizing and painting."
    },
    {
    description: "Metal component finishing operations.",
    materials: [
        "Mild Steel (MS)",
        "Stainless Steel (SS)",
        "Aluminium"
    ],
    specifications: [
        "Buffing",
        "Grinding"
    ],
    overview: "Buffing and grinding operations support surface finishing of fabricated metal components."
   },
   {
    description: "Sheet metal rolling services.",
    materials: [
        "Different types of sheet metals"
    ],
    specifications: [
        "Rolling capacity up to 3 mm sheet thickness"
    ],
    overview: "Sheet metal rolling operations are available for sheets up to 3 mm thickness."
    },
     
     
     
        {
            description:
                "Powder coating services for fabricated metal components through an external partner facility.",

            materials: [
                "Fabricated metal components",
                "Industrial products"
            ],

            specifications: [
                "Service provided through an external partner facility",
                "Not an in-house facility"
            ],

            overview:
                "Powder coating services are arranged through an external partner facility to support surface finishing requirements for customer projects."
        }
    ];

    function populateOperationList(listElement, items) 
    {
    const section = listElement.closest('.service-modal-info');

    listElement.innerHTML = "";

    if (items.length === 0) {
        section.style.display = "none";
        return;
    }

    section.style.display = "";

    items.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        listElement.appendChild(li);
    });
    }

    function openOperationsModal(card, index) {
        const image = card.querySelector('.service-image');
        const title = card.querySelector('h3');
        const description = card.querySelector('p');
        const details = operationDetails[index];

        if (!image || !title || !description || !details) return;

        activeOperationCard = card;

        operationsImage.src = image.src;
        operationsImage.alt = image.alt;
        operationsTitle.textContent = title.textContent;
        operationsDescription.textContent = details.description;

        populateOperationList(
            operationsMaterials,
            details.materials
        );

        populateOperationList(
            operationsSpecifications,
            details.specifications
        );

        operationsOverview.textContent = details.overview;

        serviceModal.classList.remove('active');
        operationsModal.classList.add('active');

        operationsModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        operationsClose.focus();
    }

    function closeOperationsModal() {
        operationsModal.classList.remove('active');
        operationsModal.setAttribute('aria-hidden', 'true');

        document.body.style.overflow = '';

        if (activeOperationCard) {
            activeOperationCard.focus();
        }
    }

    operationsCards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-haspopup', 'dialog');

        card.addEventListener('click', () => {
            openOperationsModal(card, index);
        });

        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openOperationsModal(card, index);
            }
        });
    });

    operationsClose.addEventListener(
        'click',
        closeOperationsModal
    );

    operationsModal.addEventListener('click', (event) => {
        if (event.target === operationsModal) {
            closeOperationsModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            operationsModal.classList.contains('active')
        ) {
            closeOperationsModal();
        }
    });
}


// ======================================
// PROJECT DETAILS POPUP
// ======================================

const projectCards = document.querySelectorAll(
    '#projects .project-card'
);

const projectModal = document.getElementById('projectModal');
const projectClose = document.getElementById('projectModalClose');
const projectImage = document.getElementById('projectModalImage');
const projectTitle = document.getElementById('projectModalTitle');
const projectCategory = document.getElementById('projectModalCategory');
const projectDescription = document.getElementById(
    'projectModalDescription'
);
const projectDetailsList = document.getElementById('projectModalDetails');
const projectOverview = document.getElementById('projectModalOverview');

if (
    projectModal &&
    projectClose &&
    projectImage &&
    projectTitle &&
    projectCategory &&
    projectDescription &&
    projectDetailsList &&
    projectOverview
) {
    let activeProjectCard = null;

    const projectDetails = [
        {
            category: "Chassis",
            description:
                "Manufacturing of chassis skeleton structures for industrial and vehicle-related applications.",

            details: [
                "Chassis skeleton structures",
                "Fabrication based on project requirements"
            ],

            overview:
                "OMKAR undertakes chassis skeleton manufacturing as part of its fabrication and engineering capabilities."
        },

        {
            category: "E-Vehicle Components",
            description:
                "Manufacturing of e-vehicle assembly and fitment parts using SS, aluminium, MS and special materials.",

            details: [
                "E-vehicle assembly and fitment parts",
                "Stainless Steel (SS)",
                "Aluminium",
                "Mild Steel (MS)",
                "Special materials"
            ],

            overview:
                "Fabrication of components for e-vehicle assembly and fitment applications using the materials identified for this project."
        },

        {
            category: "Railway",
            description:
                "Fabrication of railway products using stainless steel and mild steel.",

            details: [
                "Railway products",
                "Stainless Steel (SS)",
                "Mild Steel (MS)"
            ],

            overview:
                "Manufacturing of fabricated railway-related products in SS and MS, according to project requirements."
        },

        {
            category: "Agriculture",
            description:
                "Fabrication and manufacturing of agricultural machinery products.",

            details: [
                "Agricultural machinery products",
                "Fabricated metal components"
            ],

            overview:
                "OMKAR undertakes manufacturing of agricultural machinery products as part of its industrial fabrication work."
        },

        {
            category: "Powder Coating",
            description:
                "Powder coating booth assembly products for industrial applications.",

            details: [
                "Powder coating booth assembly products",
                "Industrial fabricated components"
            ],

            overview:
                "This project showcases powder coating booth assembly products. Powder coating services are arranged through an external partner facility."
        },

        {
            category: "Tanks",
            description:
                "Manufacturing of oil tanks and fuel tanks for industrial applications.",

            details: [
                "Oil tanks",
                "Fuel tanks",
                "Fabricated tank products"
            ],

            overview:
                "OMKAR undertakes oil tank and fuel tank manufacturing as part of its fabrication capabilities."
        },

        {
            category: "Leakage-Proof Products",
            description:
                "Manufacturing of leakage-proof fabricated products for industrial requirements.",

            details: [
                "Leakage-proof products",
                "Fabricated metal assemblies"
            ],

            overview:
                "This project showcases leakage-proof fabricated products. Specific testing methods and pressure ratings should be confirmed with the client."
        },

        {
            category: "Bending",
            description:
                "Sheet metal bending operations for industrial fabrication requirements.",

            details: [
                "Bending operations",
                "Sheet metal components",
                "Capacity: up to 1.5 metres length and 6 mm thickness",
                "Capacity: up to 4 metres length and 16 mm thickness",
                "Not all types of bending are applicable"
            ],

            overview:
                "Bending operations are available within the specified length and thickness capacities, subject to the type of bending required."
        },

        {
            category: "Laser Cutting",
            description:
                "Laser-cut product manufacturing for industrial fabrication applications.",

            details: [
                "Laser-cut products",
                "MS cutting capacity up to 40 mm, as stated in the project showcase"
            ],

            overview:
                "This project showcases laser-cut MS products. Additional machine specifications and material-wise cutting capacities should be confirmed with the client."
        }
    ];

    function openProjectModal(card, index) {
        const image = card.querySelector('img');
        const title = card.querySelector('h3');
        const category = card.querySelector('.project-label span');
        const details = projectDetails[index];

        if (!image || !title || !category || !details) return;

        activeProjectCard = card;

        projectImage.src = image.src;
        projectImage.alt = image.alt;
        projectTitle.textContent = title.textContent;
        projectCategory.textContent = details.category;
        projectDescription.textContent = details.description;
        projectOverview.textContent = details.overview;

        projectDetailsList.innerHTML = "";

        details.details.forEach((item) => {
            const li = document.createElement("li");
            li.textContent = item;
            projectDetailsList.appendChild(li);
        });

        projectModal.classList.add('active');
        projectModal.setAttribute('aria-hidden', 'false');

        document.body.style.overflow = 'hidden';

        projectClose.focus();
    }

    function closeProjectModal() {
        projectModal.classList.remove('active');
        projectModal.setAttribute('aria-hidden', 'true');

        document.body.style.overflow = '';

        if (activeProjectCard) {
            activeProjectCard.focus();
        }
    }

    projectCards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-haspopup', 'dialog');

        card.addEventListener('click', () => {
            openProjectModal(card, index);
        });

        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openProjectModal(card, index);
            }
        });
    });

    projectClose.addEventListener('click', closeProjectModal);

    projectModal.addEventListener('click', (event) => {
        if (event.target === projectModal) {
            closeProjectModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            projectModal.classList.contains('active')
        ) {
            closeProjectModal();
        }
    });
}


// ======================================
// VISION, MISSION & QUALITY POLICY POPUP
// ======================================

const valuesCards = document.querySelectorAll(
    '#vision-mission .value-card'
);

const valuesModal = document.getElementById('valuesModal');
const valuesClose = document.getElementById('valuesModalClose');
const valuesImage = document.getElementById('valuesModalImage');
const valuesTitle = document.getElementById('valuesModalTitle');
const valuesDescription = document.getElementById(
    'valuesModalDescription'
);
const valuesDetails = document.getElementById('valuesModalDetails');
const valuesInfo = document.getElementById('valuesModalInfo');

if (
    valuesModal &&
    valuesClose &&
    valuesImage &&
    valuesTitle &&
    valuesDescription &&
    valuesDetails &&
    valuesInfo
) {
    let activeValuesCard = null;

   
const valuesContent = [
    {
        description:
            "To become a trusted name in engineering and fabrication by delivering reliable, high-quality products and services. We aim to achieve excellence through continuous improvement, modern manufacturing practices and a skilled workforce. We aspire to build long-term customer relationships while contributing to industrial growth through socially and environmentally responsible operations.",
        points: [
            "Strive for leadership and excellence in engineering and fabrication.",
            "Deliver reliable products that meet customer expectations.",
            "Adopt improved manufacturing practices and technologies.",
            "Build lasting relationships through trust and commitment.",
            "Promote socially and environmentally responsible operations."
        ]
    },

    {
        description:
            "To produce and continually develop quality engineering and fabrication products at competitive prices. We are committed to understanding customer requirements, maintaining efficient manufacturing processes and delivering dependable solutions. Through teamwork, technical development and continuous improvement, we strive to serve our customers with integrity while fostering an environment where innovation and environmental responsibility can thrive.",
        points: [
            "Understand and fulfil customer requirements.",
            "Maintain consistent product quality and timely delivery.",
            "Continuously improve manufacturing processes.",
            "Encourage teamwork, innovation and technical development.",
            "Provide competitive and dependable engineering solutions.",
            "Conduct business with integrity and responsibility."
        ]
    },

    {
        description:
            "At OMKAR ENGINEERING AND FABRICATION, quality is an essential part of every stage of our work. We are committed to meeting customer requirements, maintaining consistent product standards and continually improving the effectiveness of our Quality Management System.",
        points: [
            "Deliver quality products and services on time.",
            "Continually improve our Quality Management System.",
            "Communicate our quality policy effectively.",
            "Standardise, audit and improve our procedures.",
            "Seek customer feedback and address it appropriately."
        ]
    }
];


    function openValuesModal(card, index) {
        const image = card.querySelector('img');
        const title = card.querySelector('h3');
        const details = valuesContent[index];

        if (!image || !title || !details) return;

        activeValuesCard = card;

        valuesImage.src = image.src;
        valuesImage.alt = image.alt;
        valuesTitle.textContent = title.textContent;
        valuesDescription.textContent = details.description;

        valuesDetails.innerHTML = "";

        if (details.points.length === 0) {
            valuesInfo.style.display = "none";
        } else {
            valuesInfo.style.display = "";

            details.points.forEach((point) => {
                const li = document.createElement("li");
                li.textContent = point;
                valuesDetails.appendChild(li);
            });
        }

        valuesModal.classList.add('active');
        valuesModal.setAttribute('aria-hidden', 'false');

        document.body.style.overflow = 'hidden';

        valuesClose.focus();
    }

    function closeValuesModal() {
        valuesModal.classList.remove('active');
        valuesModal.setAttribute('aria-hidden', 'true');

        document.body.style.overflow = '';

        if (activeValuesCard) {
            activeValuesCard.focus();
        }
    }

    valuesCards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-haspopup', 'dialog');

        card.addEventListener('click', () => {
            openValuesModal(card, index);
        });

        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openValuesModal(card, index);
            }
        });
    });

    valuesClose.addEventListener('click', closeValuesModal);

    valuesModal.addEventListener('click', (event) => {
        if (event.target === valuesModal) {
            closeValuesModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            valuesModal.classList.contains('active')
        ) {
            closeValuesModal();
        }
    });
}

/* Partner Card Flip Interaction */

document.querySelectorAll('.partner-card').forEach((card) => {

    // Only activate cards that have the new flip structure
    if (!card.querySelector('.partner-card-inner')) return;

    function flipCard() {
        const isFlipped = card.classList.toggle('is-flipped');

        card.setAttribute('aria-expanded', String(isFlipped));
    }

    // Mouse click and mobile tap
    card.addEventListener('click', flipCard);

    // Keyboard accessibility
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            flipCard();
        }
    });

});



/* =========================================
   OMKAR - INTERACTIVE CURSOR GRID + SPARKS
   HOME + ABOUT SECTIONS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!finePointer.matches || reducedMotion.matches) return;

    const sections = document.querySelectorAll("#home, #about");

    sections.forEach(section => {

        const effect = section.querySelector(".cursor-grid-effect");
        if (!effect) return;

        // Create spark canvas
        const canvas = document.createElement("canvas");
        canvas.className = "cursor-sparks-canvas";
        effect.appendChild(canvas);

        const ctx = canvas.getContext("2d");

        let width = 0;
        let height = 0;
        let particles = [];
        let sparkAnimationFrame = null;
        let lastSparkTime = 0;

        function resizeCanvas() {
            const rect = section.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            width = rect.width;
            height = rect.height;

            canvas.width = width * dpr;
            canvas.height = height * dpr;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        // Create welding sparks
        function createSparks(x, y) {

            const count = 4 + Math.floor(Math.random() * 4);

            for (let i = 0; i < count; i++) {

               // Sparks travel downward from the laser cutting tip
                const angle = (Math.PI / 2) + (Math.random() - 0.5) * 1.1;
                const speed = 0.8 + Math.random() * 2.2;

                particles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: 0.018 + Math.random() * 0.025,
                    size: 2.5 + Math.random() * 2.5
                });
            }

            if (!sparkAnimationFrame) {
                animate();
            }
        }

        // Animate sparks
        function animate() {

            ctx.clearRect(0, 0, width, height);

            particles = particles.filter(p => p.life > 0);

            particles.forEach(p => {

                const oldX = p.x;
                const oldY = p.y;

                p.x += p.vx;
                p.y += p.vy;

                p.vy += 0.035;
                p.vx *= 0.985;
                p.life -= p.decay;

                ctx.beginPath();
                ctx.moveTo(oldX, oldY);
                ctx.lineTo(p.x, p.y);

            ctx.strokeStyle = `rgba(255, ${Math.floor(110 + 110 * p.life)}, ${Math.floor(15 + 35 * p.life)}, ${Math.min(1, p.life * 1.4)})`;

            ctx.lineWidth = p.size * p.life;
            ctx.shadowBlur = 22;
            ctx.shadowColor = "rgba(255, 125, 20, 1)";

            ctx.stroke();

            });

            ctx.shadowBlur = 0;

           if (particles.length > 0) {
             sparkAnimationFrame = requestAnimationFrame(animate);
            } else {
            sparkAnimationFrame = null;
            }
        }

        // Track cursor
        section.addEventListener("pointermove", event => {

            const rect = section.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            // Emit fire-coloured sparks only in Home
            if (section.id === "home") {
             const now = performance.now();

             if (now - lastSparkTime > 45) {
                createSparks(x, y + 35);
                lastSparkTime = now;
                }
}

            effect.style.setProperty("--cursor-x", `${x}px`);
            effect.style.setProperty("--cursor-y", `${y}px`);

            effect.classList.add("is-active");

           

        });

        // Hide spotlight when pointer leaves
        section.addEventListener("pointerleave", () => {
            effect.classList.remove("is-active");
        });

    });

});



/* =========================================
   OMKAR - FOLLOWING CNC LASER NOZZLE
   HOME + ABOUT SECTIONS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const sections = document.querySelectorAll("#home");

    sections.forEach(section => {

        const nozzle = document.createElement("img");

        nozzle.src = "images/laser-nozzle-cursor.png";
        nozzle.alt = "";
        nozzle.className = "laser-nozzle-cursor";
        nozzle.setAttribute("aria-hidden", "true");

        section.appendChild(nozzle);

        let currentX = 0;
        let currentY = 0;
        let targetX = 0;
        let targetY = 0;
        let animationFrame = null;
        let lastSparkTime = 0;

        function animateNozzle() {

            currentX += (targetX - currentX) * 0.99;
            currentY += (targetY - currentY) * 0.99;

            // Emit blue sparks from the moving nozzle tip
            const now = performance.now();

           // Keep nozzle animation independent of spark canvas
            nozzle.style.left = `${currentX}px`;
            nozzle.style.top = `${currentY}px`;

            if (
                Math.abs(targetX - currentX) > 0.5 ||
                Math.abs(targetY - currentY) > 0.5
            ) {
                animationFrame = requestAnimationFrame(animateNozzle);
            } else {
                animationFrame = null;
            }
        }

        section.addEventListener("pointermove", event => {

            const rect = section.getBoundingClientRect();

            targetX = event.clientX - rect.left;
            targetY = event.clientY - rect.top;

            
            if (!nozzle.classList.contains("is-visible")) {
                currentX = targetX;
                currentY = targetY;

                nozzle.style.left = `${currentX}px`;
                nozzle.style.top = `${currentY}px`;

                nozzle.classList.add("is-visible");
            }

            if (!animationFrame) {
                animationFrame = requestAnimationFrame(animateNozzle);
            }

        });

        section.addEventListener("pointerleave", () => {

            nozzle.classList.remove("is-visible");

            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

        });

    });

});


// =====================================
// OMKAR FLOATING CONTACT ASSISTANT
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const contactToggle = document.getElementById("contact-toggle");
    const contactPanel = document.getElementById("contact-panel");

    if (!contactToggle || !contactPanel) return;

    contactToggle.addEventListener("click", function () {

        const isOpen = contactPanel.classList.toggle("active");

        contactToggle.setAttribute("aria-expanded", isOpen);
        contactToggle.setAttribute(
            "aria-label",
            isOpen ? "Close contact options" : "Open contact options"
        );

        contactToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-comments"></i>';
    });

    // Close panel when clicking outside
    document.addEventListener("click", function (event) {

        if (!event.target.closest(".contact-assistant")) {

            contactPanel.classList.remove("active");

            contactToggle.setAttribute("aria-expanded", "false");
            contactToggle.setAttribute("aria-label", "Open contact options");

            contactToggle.innerHTML =
                '<i class="fa-solid fa-comments"></i>';
        }

    });

});
