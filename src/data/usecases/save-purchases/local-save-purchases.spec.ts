import { CacheStore } from "@/data/protocols/cache";
import { LocalSavePurchase } from "@/data/usecases";
import { SavePurchases } from "@/domain/usecases/save-purchases";

class CacheStoreSpy implements CacheStore {
  deleteCallsCount = 0;
  insertCallsCount = 0;
  deleteKey: string = "";
  insertKey: string = "";
  insertValues: Array<SavePurchases.Params> = [];

  delete(key: string): void {
    this.deleteCallsCount++;
    this.deleteKey = key;
  }

  insert(key: string, value: any): void {
    this.insertCallsCount++;
    this.insertKey = key;
    this.insertValues = value;
  }

  simulateDeleteError(): void {
    jest.spyOn(CacheStoreSpy.prototype, "delete").mockImplementationOnce(() => {
      throw new Error();
    });
  }

  simulateInsertError(): void {
    jest.spyOn(CacheStoreSpy.prototype, "insert").mockImplementationOnce(() => {
      throw new Error();
    });
  }
}

const mockPurchases = (): Array<SavePurchases.Params> => [
  {
    id: "1",
    date: new Date(),
    value: 100,
  },
  {
    id: "2",
    date: new Date(),
    value: 200,
  },
];

const localSaveFactory = (): {
  cacheStore: CacheStoreSpy;
  localSave: LocalSavePurchase;
} => {
  const cacheStore = new CacheStoreSpy();
  const localSave = new LocalSavePurchase(cacheStore);
  return { cacheStore, localSave };
};

describe("LocalSavePurchase", () => {
  test("Should not delete cache on delete.", () => {
    const cacheStore = localSaveFactory().cacheStore;

    expect(cacheStore.deleteCallsCount).toBe(0);
  });

  test("Should delete old cache on save.", async () => {
    const { cacheStore, localSave } = localSaveFactory();

    localSave.save(mockPurchases());

    expect(cacheStore.deleteCallsCount).toBe(1);
  });

  test("Should delete old cache with correct key on save.", async () => {
    const { cacheStore, localSave } = localSaveFactory();

    await localSave.save(mockPurchases());

    expect(cacheStore.deleteKey).toBe("purchases");
    expect(cacheStore.deleteCallsCount).toBe(1);
  });

  test("Should not insert new cache when receive an error on delete.", async () => {
    const { cacheStore, localSave } = localSaveFactory();
    cacheStore.simulateDeleteError();

    const promise = localSave.save(mockPurchases());

    expect(cacheStore.insertCallsCount).toBe(0);
    expect(promise).rejects.toThrow();
  });

  test("Should insert new cache if delete succeeds.", async () => {
    const { cacheStore, localSave } = localSaveFactory();
    const purchases = mockPurchases();

    await localSave.save(purchases);

    expect(cacheStore.deleteCallsCount).toBe(1);
    expect(cacheStore.insertCallsCount).toBe(1);
    expect(cacheStore.insertKey).toBe("purchases");
    expect(cacheStore.insertValues).toEqual(purchases);
  });

  test("Should throw if insert throws an error", async () => {
    const { cacheStore, localSave } = localSaveFactory();
    cacheStore.simulateInsertError();

    const promise = localSave.save(mockPurchases());

    expect(promise).rejects.toThrow();
  });
});
