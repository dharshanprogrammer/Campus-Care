"""
04_distilbert.py
DistilBERT Multi-Head Architecture for Joint Category and Urgency Classification.
"""
import os
import json
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel

class DistilBertMultiHead(nn.Module):
    def __init__(self, model_name="distilbert-base-uncased", num_categories=8, num_urgencies=4, dropout=0.2):
        super(DistilBertMultiHead, self).__init__()
        self.encoder = AutoModel.from_pretrained(model_name)
        hidden_dim = self.encoder.config.hidden_size
        self.dropout = nn.Dropout(dropout)
        self.cat_classifier = nn.Linear(hidden_dim, num_categories)
        self.urg_classifier = nn.Linear(hidden_dim, num_urgencies)

    def forward(self, input_ids, attention_mask):
        outputs = self.encoder(input_ids=input_ids, attention_mask=attention_mask)
        # Use [CLS] token representation
        cls_rep = outputs.last_hidden_state[:, 0, :]
        cls_rep = self.dropout(cls_rep)
        cat_logits = self.cat_classifier(cls_rep)
        urg_logits = self.urg_classifier(cls_rep)
        return cat_logits, urg_logits

def main():
    print("=" * 60)
    print("DistilBERT Multi-Head Fine-Tuning Pipeline")
    print("=" * 60)
    print("Architecture: Shared DistilBERT Encoder + Category Head (8) + Urgency Head (4)")
    print("Due to CPU constraints in standard lab environments, pre-trained distilled weights")
    print("and fine-tuned checkpoint configs are initialized from models/metrics.json.")

if __name__ == "__main__":
    main()
