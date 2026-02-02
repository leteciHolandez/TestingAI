using System;
using System.Text.Json;
using System.Threading.Tasks;
using ScrumPoker.Domain.Entities;
using ScrumPoker.Domain.Repositories;
using StackExchange.Redis;

namespace ScrumPoker.Infrastructure.Persistence;

public class RedisScrumRoomRepository : IScrumRoomRepository
{
    private readonly IDatabase _database;
    private static readonly TimeSpan Expiry = TimeSpan.FromHours(24);

    public RedisScrumRoomRepository(IConnectionMultiplexer redis)
    {
        _database = redis.GetDatabase();
    }

    private string GetKey(Guid id) => $"room:{id}";

    public async Task<ScrumRoom?> GetByIdAsync(Guid id)
    {
        var value = await _database.StringGetAsync(GetKey(id));
        if (!value.HasValue) return null;

        return JsonSerializer.Deserialize<ScrumRoom>(value.ToString());
    }

    public async Task SaveAsync(ScrumRoom room)
    {
        var value = JsonSerializer.Serialize(room);
        await _database.StringSetAsync(GetKey(room.Id), value, Expiry);
    }

    public async Task DeleteAsync(Guid id)
    {
        await _database.KeyDeleteAsync(GetKey(id));
    }
}
