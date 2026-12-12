# ABC Group website test plan

## Goal and scope

Verify that visitors can navigate the public site, recover from invalid input, and retry a failed appointment. Browser tests replay captured public HTML, JavaScript, and CSS. A separate production suite sends four read-only GET requests. Use staging with a test inbox for server-side form validation, persistence, and delivery.

| Priority | Area | Scenarios and expected result | Execution |
| --- | --- | --- | --- |
| P0 | Production availability | Home, Services, and Contact return HTTP 200 with an expected page marker. An unknown page returns 404. | Automated, production GET only |
| P0 | Public routes and layout | The six main routes, four category routes, and three policies have their expected heading, navbar, and footer. Each top-level link opens its destination on desktop and mobile. | Automated, replay |
| P0 | Routes and browser history | Home consultation and footer quote links reach Contact. From Services, go to Contact, go back and forward, then return and select a category. Each page remains usable. | Automated, replay |
| P0 | Inquiry validation | Omit each required field individually, enter a malformed email, and test nine characters and a space-padded short message. Client validation blocks submission and preserves input. Correct a nine-character message to ten and verify one intercepted request with the expected fields. | Automated, replay |
| P0 | Appointment validation and history | Required or invalid personal details block Next. Fix the email, move to step two, go back and forward, then close and reopen. Values survive Back and are cleared on close. | Automated, replay |
| P0 | Appointment error and retry | Simulate HTTP 503. Check feedback, retained details, and that the button re-enables. Retry and verify confirmation after the mock accepts the request. | Automated, replay |
| P0 | Server-side validation and delivery | On staging, test invalid input against both endpoints and verify rejection without persistence or delivery. Submit valid details and verify one saved inquiry or appointment, one confirmation, and the expected test inbox message. | Staging |
| P1 | Service discovery | Each Services card opens its category. Spot-check category listings, detail links, and the About section and FAQ controls. | Category navigation automated, detail checks manual |
| P1 | Blog and How It Works | Open an article and return to its listing. Follow strategy and initiative links and verify the relevant content. | Manual |
| P1 | Accessibility and layout | Check focus, keyboard navigation, form instructions and error announcements, dialog focus restoration, and overflow at narrow widths and 200% zoom. | Manual |
| P2 | External destinations | Confirm the map link targets Google Maps and spot-check phone, email, and subsidiary links. | Map URL automated, remaining checks manual |

## Known defects

| Defect | Reproduction | Expected |
| --- | --- | --- |
| Appointment cannot advance on Contact with valid booking details | Open Book Appointment from Contact. Leave the inquiry form blank, fill the four required booking fields, and select Next. The dialog stays on Personal Information. Both forms use the same email and phone IDs and the booking script looks them up across the document. | Next opens Appointment Details using the fields in the booking dialog. |
| Inquiry email feedback has no readable error message | Enter a malformed email in the inquiry form and leave the field. It gets a red border but the error text is missing. The validator references an absent error element. | Show a visible message explaining how to correct the email. |

Both cases have expected-failure tests. When a fix makes one pass, remove its expected-failure annotation.

## Runs and release criteria

- Run Chromium while developing. Run the replay suite across Chromium, Firefox, WebKit, and Pixel 5 emulation before release, then run the production GET smoke separately.
- Complete the applicable staging checks before release. Record the case, URL, browser and viewport, input, expected and actual behavior, and supporting trace or screenshot for any issue.
