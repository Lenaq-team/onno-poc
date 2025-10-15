import express from 'express';
import cors from 'cors';
import { serverInit } from '@/server';
import { config } from '@/config';
import path from 'path';
import helmet from 'helmet';
import compression from 'compression';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(helmet());
app.use(compression());

serverInit({ app, config });