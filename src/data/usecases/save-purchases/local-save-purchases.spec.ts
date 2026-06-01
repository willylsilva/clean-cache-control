import { CacheStore } from "@/data/protocols/cache";
import { LocalSavePurchase } from "@/data/usecases";

class CacheStoreSpy implements CacheStore {
  deleteCallsCount = 0;
  insertCallsCount = 0;
  deleteKey: string = "";
  insertKey: string = "";

  delete(key: string): void {
    this.deleteCallsCount++;
    this.deleteKey = key;
  }

  insert(key: string): void {
    this.insertCallsCount++;
    this.insertKey = key;
  }
}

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

    localSave.save();

    expect(cacheStore.deleteCallsCount).toBe(1);
  });

  test("Should delete old cache with correct key on save.", async () => {
    const { cacheStore, localSave } = localSaveFactory();

    await localSave.save();

    expect(cacheStore.deleteKey).toBe("purchases");
    expect(cacheStore.deleteCallsCount).toBe(1);
  });

  test("Should not insert new cache when receive an error on delete.", async () => {
    const { cacheStore, localSave } = localSaveFactory();
    jest.spyOn(cacheStore, "delete").mockImplementationOnce(() => {
      throw new Error();
    });

    const promise = localSave.save();

    expect(cacheStore.insertCallsCount).toBe(0);
    expect(promise).rejects.toThrow();
  });

  test("Should insert new cache if delete succeeds.", async () => {
    const { cacheStore, localSave } = localSaveFactory();

    await localSave.save();

    expect(cacheStore.deleteCallsCount).toBe(1);
    expect(cacheStore.insertCallsCount).toBe(1);
    expect(cacheStore.insertKey).toBe("purchases");
  });
});
