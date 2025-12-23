import { TrainingConfig } from '../types';

export const generatePythonCode = (config: TrainingConfig): string => {
  return `import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from transformers import AutoTokenizer, AutoModel
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, matthews_corrcoef, average_precision_score
import numpy as np
from tqdm import tqdm
import random

# --- 1. Configuration ---
CONFIG = {
    'model_name': '${config.modelName}',
    'max_length': ${config.maxLength},
    'batch_size': ${config.batchSize},
    'lr': ${config.learningRate},
    'epochs': ${config.numEpochs},
    'dropout': ${config.dropout},
    'freeze_backbone': ${config.freezeBackbone ? 'True' : 'False'},
    'pooling': '${config.poolingStrategy}', # 'cls' or 'mean'
    'device': 'cuda' if torch.cuda.is_available() else 'cpu'
}

print(f"Using device: {CONFIG['device']}")

# --- 2. Data Preparation (Mock Loader) ---
# In a real scenario, use BioPython or simple file parsing for FASTA/CSV
class AMPDataset(Dataset):
    def __init__(self, sequences, labels, tokenizer, max_len):
        self.sequences = sequences
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.sequences)

    def __getitem__(self, item):
        seq = self.sequences[item]
        label = self.labels[item]

        # ESM Tokenizer expects spaces between amino acids generally, 
        # but AutoTokenizer handles standard string well for ESM models.
        encoding = self.tokenizer.encode_plus(
            seq,
            add_special_tokens=True,
            max_length=self.max_len,
            return_token_type_ids=False,
            padding='max_length',
            truncation=True,
            return_attention_mask=True,
            return_tensors='pt',
        )

        return {
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
            'labels': torch.tensor(label, dtype=torch.long)
        }

# --- 3. Model Architecture ---
class AMPClassifier(nn.Module):
    def __init__(self, model_name, dropout_rate=0.1, freeze=False, pooling='mean'):
        super(AMPClassifier, self).__init__()
        self.bert = AutoModel.from_pretrained(model_name)
        self.pooling = pooling
        
        if freeze:
            for param in self.bert.parameters():
                param.requires_grad = False
        
        self.drop = nn.Dropout(dropout_rate)
        # ESM2 t12 hidden size is 480, t33 is 1280. We grab it dynamically.
        self.hidden_size = self.bert.config.hidden_size
        self.out = nn.Linear(self.hidden_size, 2) # Binary Classification

    def forward(self, input_ids, attention_mask):
        outputs = self.bert(
            input_ids=input_ids,
            attention_mask=attention_mask,
            output_attentions=True # For interpretability later
        )
        
        # Last hidden state: [batch_size, seq_len, hidden_dim]
        last_hidden_state = outputs.last_hidden_state
        
        if self.pooling == 'cls':
            # Use [CLS] token (first token)
            pooled_output = last_hidden_state[:, 0, :]
        else:
            # Mean Pooling (exclude padding via mask)
            # Mask expansion: [batch, seq, 1]
            input_mask_expanded = attention_mask.unsqueeze(-1).expand(last_hidden_state.size()).float()
            sum_embeddings = torch.sum(last_hidden_state * input_mask_expanded, 1)
            sum_mask = input_mask_expanded.sum(1)
            sum_mask = torch.clamp(sum_mask, min=1e-9)
            pooled_output = sum_embeddings / sum_mask

        output = self.drop(pooled_output)
        return self.out(output), outputs.attentions

# --- 4. Training Helper ---
def train_epoch(model, data_loader, loss_fn, optimizer, device, scheduler=None):
    model = model.train()
    losses = []
    correct_predictions = 0
    
    for d in tqdm(data_loader, desc="Training"):
        input_ids = d["input_ids"].to(device)
        attention_mask = d["attention_mask"].to(device)
        targets = d["labels"].to(device)

        outputs, _ = model(input_ids=input_ids, attention_mask=attention_mask)
        _, preds = torch.max(outputs, dim=1)
        loss = loss_fn(outputs, targets)

        correct_predictions += torch.sum(preds == targets)
        losses.append(loss.item())

        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()
        if scheduler:
            scheduler.step()
        optimizer.zero_grad()

    return correct_predictions.double() / len(data_loader.dataset), np.mean(losses)

def eval_model(model, data_loader, loss_fn, device):
    model = model.eval()
    losses = []
    correct_predictions = 0
    all_preds = []
    all_targets = []
    all_probs = []

    with torch.no_grad():
        for d in data_loader:
            input_ids = d["input_ids"].to(device)
            attention_mask = d["attention_mask"].to(device)
            targets = d["labels"].to(device)

            outputs, _ = model(input_ids=input_ids, attention_mask=attention_mask)
            _, preds = torch.max(outputs, dim=1)
            probs = torch.softmax(outputs, dim=1)[:, 1] # Prob for class 1
            
            loss = loss_fn(outputs, targets)

            correct_predictions += torch.sum(preds == targets)
            losses.append(loss.item())
            
            all_preds.extend(preds.cpu().numpy())
            all_targets.extend(targets.cpu().numpy())
            all_probs.extend(probs.cpu().numpy())

    acc = correct_predictions.double() / len(data_loader.dataset)
    mcc = matthews_corrcoef(all_targets, all_preds)
    auprc = average_precision_score(all_targets, all_probs)
    
    return acc, np.mean(losses), mcc, auprc

# --- 5. Main Execution Block ---
def main():
    # A. Load Data (Placeholder)
    # Replace this with code to read '${config.positiveDataPath}' and '${config.negativeDataPath}'
    print("Loading Data...")
    pos_seqs = ["MKTIIALSYIFCLVFADYKDDDDK" for _ in range(100)] # Dummy
    neg_seqs = ["MVLSEGEWQLVLHVWAKVEADVAG" for _ in range(100)] # Dummy
    sequences = pos_seqs + neg_seqs
    labels = [1] * len(pos_seqs) + [0] * len(neg_seqs)

    # Split
    X_train, X_val, y_train, y_val = train_test_split(sequences, labels, test_size=0.1, random_state=42)

    # B. Tokenizer
    tokenizer = AutoTokenizer.from_pretrained(CONFIG['model_name'])

    # C. Datasets & Loaders
    train_dataset = AMPDataset(X_train, y_train, tokenizer, CONFIG['max_length'])
    val_dataset = AMPDataset(X_val, y_val, tokenizer, CONFIG['max_length'])

    train_loader = DataLoader(train_dataset, batch_size=CONFIG['batch_size'], shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=CONFIG['batch_size'])

    # D. Initialize Model
    model = AMPClassifier(
        CONFIG['model_name'], 
        dropout_rate=CONFIG['dropout'], 
        freeze=CONFIG['freeze_backbone'],
        pooling=CONFIG['pooling']
    )
    model = model.to(CONFIG['device'])

    # E. Optimization
    optimizer = torch.optim.AdamW(model.parameters(), lr=CONFIG['lr'])
    total_steps = len(train_loader) * CONFIG['epochs']
    loss_fn = nn.CrossEntropyLoss() 
    # NOTE: If unbalanced, calculate pos_weight and use: 
    # loss_fn = nn.CrossEntropyLoss(weight=torch.tensor([1.0, pos_weight]).to(CONFIG['device']))

    # F. Training Loop
    best_mcc = -1
    for epoch in range(CONFIG['epochs']):
        print(f"Epoch {epoch + 1}/{CONFIG['epochs']}")
        train_acc, train_loss = train_epoch(model, train_loader, loss_fn, optimizer, CONFIG['device'])
        print(f"Train loss {train_loss} accuracy {train_acc}")

        val_acc, val_loss, mcc, auprc = eval_model(model, val_loader, loss_fn, CONFIG['device'])
        print(f"Val   loss {val_loss} accuracy {val_acc}")
        print(f"MCC: {mcc}, AUPRC: {auprc}")

        if mcc > best_mcc:
            torch.save(model.state_dict(), 'best_amp_model.bin')
            best_mcc = mcc
            print("Saved Best Model")

if __name__ == '__main__':
    main()
`;
};