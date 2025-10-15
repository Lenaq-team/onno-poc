import { ICard } from "@/shared/interfaces/entities/ICard";

export interface ICardRepository {
  createCard(card: ICard): Promise<ICard>;
  findCardByUserId(userId: string): Promise<ICard | null>;
  findCardByCustomerId(customerId: string): Promise<ICard | null>;
  findCardByCardId(cardId: string): Promise<ICard | null>;
  findCardByToken(token: string): Promise<ICard | null>;
  // findCardByUuid(uuid: string): Promise<ICard | null>;
  // updateCard(card: ICard): Promise<ICard>;
  // deleteCard(uuid: string): Promise<void>;
}