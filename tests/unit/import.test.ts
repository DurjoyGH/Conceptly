import { BSON, MongoClient, type Collection } from "mongodb";
import { describe, expect, it } from "vitest";
import { ANSWERS } from "@/content/answers";
import { QUESTIONS } from "@/content/bank";
import { answerSchema } from "@/domain/answer";
import { contentCollections, type ContentCollections } from "@/server/db/collections";
import { fillEmptyDatabase, importContent } from "@/server/db/import-content";

type Document = { slug: string } & Record<string, unknown>;
interface Operation {
  updateOne?: { filter: { slug: string }; update: { $set?: Document; $setOnInsert?: Document } };
  replaceOne?: { filter: { slug: string }; replacement: Document };
}

/** Holds documents in memory and supports the few operations the import uses. */
class FakeCollection {
  readonly documents = new Map<string, Document>();
  createIndexes = async () => [];
  estimatedDocumentCount = async () => this.documents.size;

  bulkWrite = async (operations: Operation[]) => {
    let upsertedCount = 0;
    let modifiedCount = 0;
    for (const { updateOne, replaceOne } of operations) {
      const slug = (updateOne ?? replaceOne)!.filter.slug;
      const stored = this.documents.get(slug);
      const next = stored
        ? (replaceOne?.replacement ?? { ...stored, ...updateOne?.update.$set })
        : (replaceOne?.replacement ?? { ...updateOne?.update.$setOnInsert, ...updateOne?.update.$set, slug });
      if (!stored) upsertedCount += 1;
      else if (JSON.stringify(stored) !== JSON.stringify(next)) modifiedCount += 1;
      this.documents.set(slug, next);
    }
    return { upsertedCount, modifiedCount };
  };
}

function fakeDatabase() {
  const questions = new FakeCollection();
  const answers = new FakeCollection();
  const collections = {
    questions: questions as unknown as Collection,
    answers: answers as unknown as Collection,
  } as unknown as ContentCollections;
  return { questions, answers, collections };
}

const content = { questions: QUESTIONS, answers: ANSWERS };

describe("importContent", () => {
  it("adds everything once, then changes nothing", async () => {
    const { collections, questions, answers } = fakeDatabase();
    expect(await importContent(collections, content)).toMatchObject({ questionsAdded: 300, answersAdded: ANSWERS.length });
    expect(await importContent(collections, content)).toEqual({
      questionsAdded: 0,
      questionsCorrected: 0,
      answersAdded: 0,
      answersReplaced: 0,
    });
    expect(questions.documents.size).toBe(300);
    expect(answers.documents.size).toBe(ANSWERS.length);
  });

  it("restores question wording but keeps edited answers", async () => {
    const { collections, questions, answers } = fakeDatabase();
    await importContent(collections, content);
    questions.documents.get("dsa-01")!.text = "Changed by accident";
    answers.documents.get("dsa-01")!.readingMinutes = 99;

    const report = await importContent(collections, content);
    expect(report).toMatchObject({ questionsCorrected: 1, answersReplaced: 0 });
    expect(questions.documents.get("dsa-01")!.text).toBe(QUESTIONS[0].text);
    expect(answers.documents.get("dsa-01")!.readingMinutes).toBe(99);
  });

  it("replaces stored answers only when asked", async () => {
    const { collections, answers } = fakeDatabase();
    await importContent(collections, content);
    answers.documents.get("dsa-01")!.readingMinutes = 99;
    expect(await importContent(collections, content, { replaceAnswers: true })).toMatchObject({ answersReplaced: 1 });
    expect(answers.documents.get("dsa-01")!.readingMinutes).toBe(ANSWERS[0].readingMinutes);
  });

  it("stores answers in a form that reads back unchanged", async () => {
    // Nothing connects here. The collection only supplies the options the driver would store with.
    const client = new MongoClient("mongodb://localhost");
    const { answers } = contentCollections(client.db("unused"));
    const { ignoreUndefined } = answers.bsonOptions;
    for (const answer of ANSWERS) {
      const stored = BSON.deserialize(BSON.serialize(answer, { ignoreUndefined }));
      expect(answerSchema.parse(stored), answer.slug).toEqual(answer);
    }
    await client.close();
  });

  it("fills an empty database and leaves a filled one alone", async () => {
    const { collections, questions } = fakeDatabase();
    await fillEmptyDatabase(collections);
    expect(questions.documents.size).toBe(300);
    questions.documents.delete("oop-01");
    await fillEmptyDatabase(collections);
    expect(questions.documents.size).toBe(299);
  });
});
