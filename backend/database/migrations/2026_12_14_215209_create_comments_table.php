
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('comments', function (Blueprint $table) {
            $table->integer('id')->autoIncrement();
            $table->integer('user_id');
            $table->integer('idea_id');
            $table->text('content');
            $table->timestamp('created_at')->nullable()->useCurrent();
            $table->timestamp('updated_at')->nullable()
                ->useCurrent()
                ->useCurrentOnUpdate();

            $table->index('user_id');
            $table->index('idea_id');

            $table->foreign('user_id')
                ->references('id')
                ->on('users');

            $table->foreign('idea_id')
                ->references('id')
                ->on('ideas');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comments');
    }
};
