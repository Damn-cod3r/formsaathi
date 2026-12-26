# FormSaathi

FormSaathi explains bank, college and government forms one line at a time, in simple **English, Hindi and Tamil**. Take a photo of the empty form and see what each line means and what to write. You can also listen to it.

<img src="docs/screenshots/tamil.png" alt="FormSaathi in Tamil" width="320">

## Example

The form says **"Nominee"**. FormSaathi says:

> The person who receives your money or policy if you die.
>
> Write a trusted person, their relation to you and their date of birth. You can change it later.

## What it does

- Reads a photo of a printed English form, or words you paste
- Explains 35 common fields, such as IFSC, PAN, nominee, domicile and KYC
- Reads the explanation aloud, if your device has a voice for that language
- Warns you clearly when a form asks for an OTP, PIN, CVV or password
- Lists the lines it does not know, so you can ask at the counter

## Private

The photo is read inside your browser and is never uploaded. There is no account and no tracking. Photograph the **empty** form, before you write your details.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
npm test
```

To put it online for free: on GitHub, set **Settings > Pages > Source** to **GitHub Actions**, then run **Publish website** in the **Actions** tab. People can then open it on any phone.

## Known limits

- The photo reader works for **printed English** only. For Hindi or Tamil forms, paste the words or use the search box.
- It knows common fields, not the special rules of each office. The office that gave you the form has the final word.
- Not every phone has a Tamil or Hindi voice. You can often add one in the phone's text-to-speech settings.
- **The Hindi and Tamil texts need a check by native speakers** before you share this widely.
- The photo reader was tested with one computer-made form that was tilted and blurred, not yet with real phone photos.

## Add a field

Open `src/core/fields.js` and copy one entry. Add the words that appear on forms, and three short texts for each language: name, meaning, and what to write. The tests check that nothing is missing.

## How it works

1. [Tesseract.js](https://github.com/naptha/tesseract.js) turns the photo into text.
2. The app fixes common reading mistakes, such as "1FSC" for "IFSC".
3. Each line is compared with the known fields. More exact fields are checked first, so "ATM PIN" (a secret) and "PIN Code" (an address) are not mixed up.

The explanations are written in advance, not made up by an AI model. They cover only the fields in the list.

## Similar projects

Several student and hackathon projects explain forms with online AI models, including one called [FormSathi](https://devpost.com/software/formsathi). FormSaathi needs no AI service, and keeps the photo on your device.
