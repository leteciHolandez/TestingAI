using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ScrumPocker.Domain.Repositories;
using ScrumPocker.Infrastructure.Configuration;
using ScrumPocker.Infrastructure.Repositories;
using StackExchange.Redis;

namespace ScrumPocker.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<RedisOptions>(configuration.GetSection(RedisOptions.SectionName));

        var redisOptions = configuration.GetSection(RedisOptions.SectionName).Get<RedisOptions>() ?? new RedisOptions();

        services.AddSingleton<IConnectionMultiplexer>(_ =>
            ConnectionMultiplexer.Connect(redisOptions.ConnectionString));

        services.AddScoped<IScrumRoomRepository, RedisScrumRoomRepository>();

        return services;
    }
}
