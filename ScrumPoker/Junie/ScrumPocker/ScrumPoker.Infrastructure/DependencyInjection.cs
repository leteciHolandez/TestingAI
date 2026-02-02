using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using ScrumPoker.Domain.Repositories;
using ScrumPoker.Infrastructure.Persistence;
using StackExchange.Redis;

namespace ScrumPoker.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var redisConnectionString = configuration.GetConnectionString("Redis") ?? "localhost";
        var redis = ConnectionMultiplexer.Connect(redisConnectionString);
        services.AddSingleton<IConnectionMultiplexer>(redis);
        
        services.AddScoped<IScrumRoomRepository, RedisScrumRoomRepository>();
        
        return services;
    }
}
