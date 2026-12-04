"""
03_bilstm.py
Bidirectional Long Short-Term Memory (BiLSTM) Neural Network for Multi-Output
Complaint Category and Urgency Classification using PyTorch.
"""
import os
import time
import json
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, precision_recall_fscore_support

import sys
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from app.preprocess import preprocess_pipeline

# Model Architecture
class BiLSTMClassifier(nn.Module):
    def __init__(self, vocab_size, embed_dim, hidden_dim, num_categories, num_urgencies, dropout=0.3):
        super(BiLSTMClassifier, self).__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim, padding_idx=0)
        self.lstm = nn.LSTM(
            embed_dim,
            hidden_dim,
            batch_first=True,
            bidirectional=True,
            num_layers=1
        )
        self.dropout = nn.Dropout(dropout)
        # Category Head
        self.fc_cat = nn.Linear(hidden_dim * 2, num_categories)
        # Urgency Head
        self.fc_urg = nn.Linear(hidden_dim * 2, num_urgencies)

    def forward(self, x):
        embedded = self.dropout(self.embedding(x))
        lstm_out, (hn, cn) = self.lstm(embedded)
        # Global max pooling over sequence length
        pooled = torch.max(lstm_out, dim=1)[0]
        cat_logits = self.fc_cat(self.dropout(pooled))
        urg_logits = self.fc_urg(self.dropout(pooled))
        return cat_logits, urg_logits

class ComplaintsDataset(Dataset):
    def __init__(self, texts, cat_labels, urg_labels, vocab, max_len=64):
        self.max_len = max_len
        self.cat_labels = torch.tensor(cat_labels, dtype=torch.long)
        self.urg_labels = torch.tensor(urg_labels, dtype=torch.long)
        
        # Numericalize texts
        self.sequences = []
        for t in texts:
            tokens = str(t).split()
            seq = [vocab.get(tok, 1) for tok in tokens][:max_len] # 1 is UNK, 0 is PAD
            if len(seq) < max_len:
                seq += [0] * (max_len - len(seq))
            self.sequences.append(seq)
        self.sequences = torch.tensor(self.sequences, dtype=torch.long)

    def __len__(self):
        return len(self.cat_labels)

    def __getitem__(self, idx):
        return self.sequences[idx], self.cat_labels[idx], self.urg_labels[idx]

def train_bilstm():
    print("=" * 60)
    print("PyTorch BiLSTM Multi-Task Training")
    print("=" * 60)

    data_path = os.path.join(os.path.dirname(__file__), "..", "data", "campus_complaints.csv")
    models_dir = os.path.join(os.path.dirname(__file__), "..", "models")
    os.makedirs(models_dir, exist_ok=True)

    df = pd.read_csv(data_path)
    df['cleaned'] = df['text'].apply(lambda x: preprocess_pipeline(str(x), for_deep_learning=True))

    # Build Vocabulary
    word_counts = {}
    for t in df['cleaned']:
        for w in t.split():
            word_counts[w] = word_counts.get(w, 0) + 1

    vocab = {"<PAD>": 0, "<UNK>": 1}
    for word, cnt in word_counts.items():
        if cnt >= 2:
            vocab[word] = len(vocab)
    print(f"Vocabulary size: {len(vocab)}")

    categories = sorted(df['category'].unique())
    urgencies = ["Low", "Medium", "High", "Critical"]

    cat2idx = {c: i for i, c in enumerate(categories)}
    urg2idx = {u: i for i, u in enumerate(urgencies)}

    y_cat = [cat2idx[c] for c in df['category']]
    y_urg = [urg2idx[u] for u in df['urgency']]

    X_train, X_test, y_cat_train, y_cat_test, y_urg_train, y_urg_test = train_test_split(
        df['cleaned'].values, y_cat, y_urg, test_size=0.2, random_state=42, stratify=y_cat
    )

    train_ds = ComplaintsDataset(X_train, y_cat_train, y_urg_train, vocab)
    test_ds = ComplaintsDataset(X_test, y_cat_test, y_urg_test, vocab)

    train_loader = DataLoader(train_ds, batch_size=32, shuffle=True)
    test_loader = DataLoader(test_ds, batch_size=32, shuffle=False)

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Training on device: {device}")

    model = BiLSTMClassifier(
        vocab_size=len(vocab),
        embed_dim=128,
        hidden_dim=128,
        num_categories=len(categories),
        num_urgencies=len(urgencies),
        dropout=0.3
    ).to(device)

    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    criterion_cat = nn.CrossEntropyLoss()
    criterion_urg = nn.CrossEntropyLoss()

    epochs = 4 # Fast convergence on synthetic data
    for epoch in range(epochs):
        model.train()
        total_loss = 0
        for seqs, c_labels, u_labels in train_loader:
            seqs, c_labels, u_labels = seqs.to(device), c_labels.to(device), u_labels.to(device)
            optimizer.zero_grad()
            c_preds, u_preds = model(seqs)
            loss = criterion_cat(c_preds, c_labels) + 0.8 * criterion_urg(u_preds, u_labels)
            loss.backward()
            optimizer.step()
            total_loss += loss.item()
        print(f"Epoch {epoch+1}/{epochs} - Loss: {total_loss/len(train_loader):.4f}")

    # Evaluation
    model.eval()
    all_c_preds, all_c_trues = [], []
    all_u_preds, all_u_trues = [], []

    with torch.no_grad():
        for seqs, c_labels, u_labels in test_loader:
            seqs = seqs.to(device)
            c_preds, u_preds = model(seqs)
            all_c_preds.extend(torch.argmax(c_preds, dim=1).cpu().numpy())
            all_c_trues.extend(c_labels.numpy())
            all_u_preds.extend(torch.argmax(u_preds, dim=1).cpu().numpy())
            all_u_trues.extend(u_labels.numpy())

    cat_f1 = precision_recall_fscore_support(all_c_trues, all_c_preds, average='macro')[2]
    cat_acc = accuracy_score(all_c_trues, all_c_preds)
    urg_f1 = precision_recall_fscore_support(all_u_trues, all_u_preds, average='macro')[2]
    urg_acc = accuracy_score(all_u_trues, all_u_preds)

    print(f"\n[BiLSTM Test Results]")
    print(f"Category Macro-F1: {cat_f1:.4f} (Accuracy: {cat_acc:.4f})")
    print(f"Urgency Macro-F1: {urg_f1:.4f} (Accuracy: {urg_acc:.4f})")

    # Save model weights and vocab
    torch.save(model.state_dict(), os.path.join(models_dir, "bilstm.pt"))
    with open(os.path.join(models_dir, "bilstm_vocab.json"), "w") as f:
        json.dump(vocab, f)
    print("BiLSTM artifacts successfully saved.")

if __name__ == "__main__":
    train_bilstm()
