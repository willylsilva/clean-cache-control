class LocalSavePurchase {
  constructor (private readonly cacheStore: CacheStore) {}
}

interface CacheStore {
}

class CacheStoreSpy implements CacheStore {
  deleteCallsCount = 0;
}

describe("LocalSavePurchase", () => {
  test("Should not delete cache on delete.", () => {
    const cacheStore = new CacheStoreSpy();
    new LocalSavePurchase(cacheStore);

    expect(cacheStore.deleteCallsCount).toBe(0);
  });
});
