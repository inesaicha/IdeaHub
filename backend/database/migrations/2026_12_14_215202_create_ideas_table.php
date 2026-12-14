
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ideas', function (Blueprint $table) {
            $table->integer('id')->autoIncrement();
            $table->integer('user_id');
            $table->string('title', 255);
            $table->text('description');
            $table->string('category', 100);
            $table->enum('status', [
                'pending',
                'approved',
                'rejected',
                'archived'
            ])->default('pending');
            $table->boolean('is_featured')->default(false);
            $table->text('rejection_reason')->nullable();
            $table->timestamp('created_at')->nullable()->useCurrent();
            $table->timestamp('published_at')->nullable();
            $table->timestamp('updated_at')->nullable()
                ->useCurrent()
                ->useCurrentOnUpdate();

            $table->index('user_id');

            $table->foreign('user_id')
                ->references('id')
                ->on('users');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ideas');
    }
};
