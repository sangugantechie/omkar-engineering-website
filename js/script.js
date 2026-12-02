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
    enquiryForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const phonePlugin = window.omkarPhonePlugin;

        if (!phonePlugin) {
            alert('Phone number validation is unavailable. Please refresh the page.');
            return;
        }

        try {
            // Wait until the phone utilities are loaded
            await phonePlugin.promise;

            // Validate according to the selected country
            if (!phonePlugin.isValidNumber()) {
                phoneInput.setCustomValidity(
                    'Please enter a valid phone number for the selected country.'
                );
                phoneInput.reportValidity();
                return;
            }

            phoneInput.setCustomValidity('');

            // Include the complete international number
            phoneInput.value = phonePlugin.getNumber();

            // Submit the form to Web3Forms
            enquiryForm.submit();

        } catch (error) {
            console.error('Phone validation error:', error);
            alert('Unable to validate the phone number. Please try again.');
        }
    });

    phoneInput.addEventListener('input', () => {
        phoneInput.setCustomValidity('');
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
