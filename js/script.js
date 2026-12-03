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

            const response = await fetch(enquiryForm.action, {
                method: 'POST',
                body: new FormData(enquiryForm)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error('Form submission failed.');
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
     
    // Clear the status message when the user starts a new enquiry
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
