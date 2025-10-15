import { ICardRepository } from "@/shared/interfaces/repositories/ICardRepository";
import { ICard } from "@/shared/interfaces/entities/ICard";
import { db } from "@/config/database";
import { DBTables } from "@/shared/interfaces/entities/enums/DBTables";

export class SqlLiteCardRepository implements ICardRepository {
  async createCard(card: ICard): Promise<ICard> {
    await db<ICard>(DBTables.CARDS).insert(card);
    return card;
  }

  async findCardByUserId(userId: string): Promise<ICard | null> {
    const card = await db<ICard>(DBTables.CARDS).where('userId', userId).first();
    return card || null;
  }

  async findCardByCustomerId(customerId: string): Promise<ICard | null> {
    const card = await db<ICard>(DBTables.CARDS).where('customerId', customerId).first();
    return card || null;
  }

  async findCardByCardId(cardId: string): Promise<ICard | null> {
    const card = await db<ICard>(DBTables.CARDS).where('cardId', cardId).first();
    return card || null;
  }

  async findCardByToken(token: string): Promise<ICard | null> {
    const card = await db<ICard>(DBTables.CARDS).where('token', token).first();
    return card || null;
  }
}