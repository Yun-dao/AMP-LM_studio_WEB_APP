export interface TrainingConfig {
  modelName: string;
  learningRate: number;
  batchSize: number;
  numEpochs: number;
  freezeBackbone: boolean;
  positiveDataPath: string;
  negativeDataPath: string;
  maxLength: number;
  poolingStrategy: 'cls' | 'mean';
  dropout: number;
}

export const DEFAULT_CONFIG: TrainingConfig = {
  modelName: 'facebook/esm2_t12_35M_UR50D',
  learningRate: 2e-5,
  batchSize: 16,
  numEpochs: 10,
  freezeBackbone: false,
  positiveDataPath: './data/positive_amp.fasta',
  negativeDataPath: './data/negative_non_amp.fasta',
  maxLength: 100,
  poolingStrategy: 'mean',
  dropout: 0.1,
};

export enum View {
  DASHBOARD = 'DASHBOARD',
  DATA_GUIDE = 'DATA_GUIDE',
  ARCHITECTURE = 'ARCHITECTURE',
  CODE = 'CODE',
}