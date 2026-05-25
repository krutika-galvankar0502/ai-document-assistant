from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import PyPDF2
import io

app = Flask(__name__)
CORS(app)  # Allow React frontend to call this API


def extract_text_from_pdf(file_bytes):
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text() + "\n"
    return text.strip()


def ask_claude(system_prompt, user_message, max_tokens=500):
    # Dummy response — replace with real API call when ready
    if "summarize" in system_prompt.lower():
        return (
            "• This document discusses key concepts and ideas across multiple sections.\n"
            "• It provides background context and sets up the main argument early on.\n"
            "• Several supporting examples and data points are presented in the middle sections.\n"
            "• The document concludes with recommendations or a summary of findings.\n"
            "• Overall tone is informative and structured for a professional audience."
        )
    else:
        words = user_message.split()
        question = next((w for w in words if "?" in w), "that topic")
        return (
            f"Based on the document content, here is a dummy answer about {question} "
            "This is placeholder text. Once you connect a real API key, "
            "you'll get accurate answers grounded in the actual document."
        )


@app.route("/summarize", methods=["POST"])
def summarize():
    """Upload a PDF and get a summary."""
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    if not file.filename.endswith(".pdf"):
        return jsonify({"error": "Only PDF files are supported"}), 400

    try:
        pdf_text = extract_text_from_pdf(file.read())

        if not pdf_text:
            return jsonify({"error": "Could not extract text from PDF"}), 400

        # Limit text to avoid token limits
        truncated_text = pdf_text[:4000]

        summary = ask_claude(
            system_prompt="You are a helpful assistant that summarizes documents clearly and concisely.",
            user_message=f"Please summarize the following document in 5-7 bullet points:\n\n{truncated_text}",
            max_tokens=500
        )

        return jsonify({"summary": summary, "text": pdf_text[:1000]})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/ask", methods=["POST"])
def ask_question():
    """Ask a question about the uploaded PDF content."""
    data = request.get_json()

    if not data or "question" not in data or "context" not in data:
        return jsonify({"error": "Missing question or document context"}), 400

    try:
        answer = ask_claude(
            system_prompt="You are a helpful assistant. Answer questions based only on the provided document content. If the answer is not in the document, say so.",
            user_message=f"Document content:\n{data['context'][:4000]}\n\nQuestion: {data['question']}",
            max_tokens=400
        )

        return jsonify({"answer": answer})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5001)
