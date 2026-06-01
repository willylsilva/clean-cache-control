class LocalSavePurchase {
  constructor(private readonly cacheStore: CacheStore) {}

  async save(): Promise<void> {
    this.cacheStore.delete();
  }
}

interface CacheStore {
  delete: () => void;
}

class CacheStoreSpy implements CacheStore {
  deleteCallsCount = 0;

  delete(): void {
    this.deleteCallsCount++;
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
});
