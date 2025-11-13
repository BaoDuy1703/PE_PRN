using Microsoft.EntityFrameworkCore;
using PRN232API.Models;

namespace PRN232API.Data
{
    public class AppDbContext : DbContext
    {
        public DbSet<Post> Posts { get; set; }

        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Post>().HasKey(p => p.Id);
            modelBuilder.Entity<Post>().Property(p => p.Id).ValueGeneratedOnAdd();
            modelBuilder.Entity<Post>()
                .Property(p => p.CreatedAt)
                .HasDefaultValueSql("NOW()");
            modelBuilder.Entity<Post>()
                .Property(p => p.UpdatedAt)
                .HasDefaultValue(null);
        }
    }
}