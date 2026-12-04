import re
import string
from typing import List

# Essential negation words to preserve in sentiment/urgency analysis
NEGATION_WORDS = {"not", "no", "never", "neither", "nor", "none", "hardly", "scarcely", "barely", "without", "stop", "urgent", "immediately", "hazard", "danger", "fire", "smoke", "leak"}

# Standard English stopwords minus negations and critical urgency markers
BASE_STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "azm", "an", "and", "any", "are", "aren't", "as", "at",
    "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can't", "cannot", "could",
    "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during", "each", "few", "for",
    "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's",
    "her", "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm",
    "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't",
    "my", "myself", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out",
    "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such",
    "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there", "there's", "these",
    "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to", "too", "under", "until",
    "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were", "weren't", "what", "what's",
    "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom", "why", "why's", "with", "won't",
    "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself", "yourselves"
} - NEGATION_WORDS

def clean_text(text: str) -> str:
    """Cleans raw complaint text: lowercases, removes URLs, emails, phone numbers, and excess whitespace."""
    if not text or not isinstance(text, str):
        return ""
    
    text = text.lower()
    # Remove URLs
    text = re.sub(r'https?://\S+|www\.\S+', ' ', text)
    # Remove HTML tags
    text = re.sub(r'<.*?>', ' ', text)
    # Remove emails
    text = re.sub(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', ' ', text)
    # Remove phone / roll numbers (preserve generic complaint context)
    text = re.sub(r'\b\d{10,12}\b', ' ', text)
    # Replace punctuation with spaces except dashes/apostrophes
    text = re.sub(r'[^\w\s\'-]', ' ', text)
    # Collapse multiple spaces
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def remove_stopwords(text: str, preserve_negations: bool = True) -> str:
    """Removes stopwords while preserving negations and high-urgency keywords."""
    tokens = text.split()
    if preserve_negations:
        filtered = [word for word in tokens if word not in BASE_STOPWORDS]
    else:
        filtered = [word for word in tokens if word not in (BASE_STOPWORDS | NEGATION_WORDS)]
    return " ".join(filtered)

def preprocess_pipeline(text: str, for_deep_learning: bool = False) -> str:
    """
    Standard preprocessing pipeline.
    Deep learning models benefit from retaining sentence structure and full punctuation/casing cues,
    while TF-IDF/SVM models benefit from cleaned tokens without stopwords.
    """
    cleaned = clean_text(text)
    if for_deep_learning:
        return cleaned
    return remove_stopwords(cleaned, preserve_negations=True)
