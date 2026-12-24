exports.handler = async function (event) {
       if (event.httpMethod !== "POST") {
         return { statusCode: 405, body: "Method Not Allowed" };
       }

       const API_KEY = process.env.GEMINI_API_KEY;
       const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

       try {
         const response = await fetch(API_URL, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: event.body,
         });
         const data = await response.json();
         return {
           statusCode: response.status,
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify(data),
         };
       } catch (error) {
         return {
           statusCode: 500,
           body: JSON.stringify({ error: { message: error.message } }),
         };
       }
     };
